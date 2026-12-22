(function () {
  'use strict';

  if (window.v20PlatformBiometric) return;

  var RECORD_PREFIX = 'v20-platform-biometric-v1:';
  var DEVICE_USER_KEY = 'v20-platform-biometric-device-user';
  var ACTIVE_RECORD_KEY = 'v20-platform-biometric-active-record';

  function biometricError(code, message, original) {
    var error = new Error(message || code);
    error.code = code;
    if (original && original.name) error.name = original.name;
    error.originalError = original || null;
    return error;
  }

  function randomBytes(length) {
    var bytes = new Uint8Array(length);
    window.crypto.getRandomValues(bytes);
    return bytes;
  }

  function bytesToBase64Url(value) {
    var bytes = value instanceof Uint8Array ? value : new Uint8Array(value);
    var binary = '';
    for (var index = 0; index < bytes.length; index += 1) {
      binary += String.fromCharCode(bytes[index]);
    }
    return btoa(binary)
      .replace(/\+/g, '-')
      .replace(/\//g, '_')
      .replace(/=+$/, '');
  }

  function base64UrlToBytes(value) {
    var base64 = String(value || '').replace(/-/g, '+').replace(/_/g, '/');
    while (base64.length % 4) base64 += '=';
    var binary = atob(base64);
    var bytes = new Uint8Array(binary.length);
    for (var index = 0; index < binary.length; index += 1) {
      bytes[index] = binary.charCodeAt(index);
    }
    return bytes;
  }

  function readJson(key) {
    try {
      var raw = localStorage.getItem(key);
      return raw ? JSON.parse(raw) : null;
    } catch (error) {
      return null;
    }
  }

  function persistentDeviceUser() {
    var stored = localStorage.getItem(DEVICE_USER_KEY);
    if (stored) return stored;
    var generated = bytesToBase64Url(randomBytes(20));
    localStorage.setItem(DEVICE_USER_KEY, generated);
    return generated;
  }

  function currentIdentity() {
    var yapeSession = readJson('yapeton_session');
    if (yapeSession && yapeSession.uid) {
      return {
        id: 'session:' + String(yapeSession.uid),
        name: String(yapeSession.phone || yapeSession.email || yapeSession.uid),
        displayName: String(yapeSession.displayName || yapeSession.name || 'Usuario de la app')
      };
    }

    var appData = readJson('user-data-xmwiizz');
    var user = appData && appData.usuario ? appData.usuario : null;
    if (user && (user.username || user.seller_id)) {
      var userName = String(user.username || user.seller_id);
      return {
        id: 'account:' + userName,
        name: userName,
        displayName: String(user.name || user.displayName || 'Usuario de la app')
      };
    }

    var deviceUser = persistentDeviceUser();
    return {
      id: 'device:' + deviceUser,
      name: 'usuario-' + deviceUser.slice(0, 10),
      displayName: 'Usuario de la app'
    };
  }

  function storageKey(identity) {
    return RECORD_PREFIX + encodeURIComponent(identity.id);
  }

  function readRecord(identity) {
    var record = readJson(storageKey(identity));
    if (!record || !record.credentialId) record = readJson(ACTIVE_RECORD_KEY);
    if (!record || !record.credentialId) {
      try {
        for (var index = 0; index < localStorage.length; index += 1) {
          var key = localStorage.key(index);
          if (key && key.indexOf(RECORD_PREFIX) === 0) {
            var candidate = readJson(key);
            if (candidate && candidate.credentialId) {
              record = candidate;
              localStorage.setItem(ACTIVE_RECORD_KEY, JSON.stringify(candidate));
              break;
            }
          }
        }
      } catch (error) {}
    }
    if (record && record.origin) {
      try {
        if (new URL(record.origin).hostname !== location.hostname) return null;
      } catch (error) {}
    }
    return record && record.credentialId ? record : null;
  }

  function writeRecord(identity, record) {
    localStorage.setItem(storageKey(identity), JSON.stringify(record));
    localStorage.setItem(ACTIVE_RECORD_KEY, JSON.stringify(record));
  }

  function platform() {
    var userAgent = navigator.userAgent || '';
    var isAppleMobile = /iPad|iPhone|iPod/.test(userAgent) ||
      (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
    if (isAppleMobile) return { id: 'ios', label: 'Face ID' };
    if (/Android/i.test(userAgent)) return { id: 'android', label: 'huella digital' };
    return { id: 'other', label: 'biometría' };
  }

  async function capability() {
    var secure = !!window.isSecureContext;
    var supported = !!(
      window.PublicKeyCredential &&
      navigator.credentials &&
      navigator.credentials.create &&
      navigator.credentials.get
    );
    var available = false;

    if (secure && supported) {
      if (typeof PublicKeyCredential.isUserVerifyingPlatformAuthenticatorAvailable === 'function') {
        try {
          available = await PublicKeyCredential.isUserVerifyingPlatformAuthenticatorAvailable();
        } catch (error) {
          available = false;
        }
      } else {
        available = true;
      }
    }

    return {
      secure: secure,
      supported: supported,
      available: available,
      platform: platform()
    };
  }

  async function assertAvailable() {
    var state = await capability();
    if (!state.secure) {
      throw biometricError('INSECURE_CONTEXT', 'Abre la app desde HTTPS o localhost para usar la biometría.');
    }
    if (!state.supported) {
      throw biometricError('UNSUPPORTED', 'Este navegador no permite usar la biometría del teléfono.');
    }
    if (!state.available) {
      throw biometricError('NO_PLATFORM_AUTHENTICATOR', 'Primero configura la biometría o el bloqueo de pantalla en tu celular.');
    }
    return state;
  }

  async function createCredential(identity) {
    var userHandle = randomBytes(32);
    var credential;

    try {
      credential = await navigator.credentials.create({
        publicKey: {
          challenge: randomBytes(32),
          rp: { name: document.title || 'Aplicación' },
          user: {
            id: userHandle,
            name: identity.name,
            displayName: identity.displayName
          },
          pubKeyCredParams: [
            { type: 'public-key', alg: -7 },
            { type: 'public-key', alg: -257 }
          ],
          authenticatorSelection: {
            authenticatorAttachment: 'platform',
            residentKey: 'discouraged',
            requireResidentKey: false,
            userVerification: 'required'
          },
          timeout: 60000,
          attestation: 'none'
        }
      });
    } catch (error) {
      if (error && error.name === 'NotAllowedError') {
        throw biometricError('CANCELLED', 'La verificación biométrica fue cancelada.', error);
      }
      if (error && error.name === 'SecurityError') {
        throw biometricError('INSECURE_CONTEXT', 'La biometría necesita HTTPS o localhost.', error);
      }
      if (error && error.name === 'NotSupportedError') {
        throw biometricError('UNSUPPORTED', 'Este celular o navegador no permite registrar la biometría.', error);
      }
      throw error;
    }

    if (!credential) {
      throw biometricError('CANCELLED', 'El teléfono no confirmó la biometría.');
    }

    writeRecord(identity, {
      credentialId: credential.id || bytesToBase64Url(credential.rawId),
      userHandle: bytesToBase64Url(userHandle),
      createdAt: new Date().toISOString(),
      origin: location.origin,
      platform: platform().id
    });
    localStorage.setItem('v20-biometric-active', '1');

    return {
      ok: true,
      registered: true,
      platform: platform()
    };
  }

  async function register() {
    await assertAvailable();
    var identity = currentIdentity();
    var record = readRecord(identity);
    if (record) {
      return {
        ok: true,
        registered: false,
        alreadyConfigured: true,
        platform: platform()
      };
    }
    return createCredential(identity);
  }

  async function authenticate() {
    await assertAvailable();
    var identity = currentIdentity();
    var record = readRecord(identity);
    if (!record) {
      throw biometricError('NOT_CONFIGURED', 'La biometría todavía no está activada en esta app.');
    }

    var assertion;
    try {
      assertion = await navigator.credentials.get({
        publicKey: {
          challenge: randomBytes(32),
          allowCredentials: [{
            type: 'public-key',
            id: base64UrlToBytes(record.credentialId),
            transports: ['internal']
          }],
          userVerification: 'required',
          timeout: 60000
        }
      });
    } catch (error) {
      if (error && error.name === 'NotAllowedError') {
        throw biometricError('CANCELLED', 'La verificación biométrica fue cancelada.', error);
      }
      throw error;
    }

    if (!assertion) throw biometricError('CANCELLED', 'El teléfono no confirmó la biometría.');
    return { ok: true, platform: platform() };
  }

  window.v20PlatformBiometric = {
    register: register,
    authenticate: authenticate,
    capability: capability,
    platform: platform,
    isConfigured: function () {
      return !!readRecord(currentIdentity());
    },
    reset: function () {
      var identity = currentIdentity();
      localStorage.removeItem(storageKey(identity));
      localStorage.removeItem(ACTIVE_RECORD_KEY);
      localStorage.removeItem('v20-biometric-active');
    }
  };
})();
