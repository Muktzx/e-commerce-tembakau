(function () {
  const config = window.FIREBASE_CONFIG || {};
  const requiredKeys = ["apiKey", "authDomain", "projectId", "storageBucket", "messagingSenderId", "appId"];
  const hasValidConfig = requiredKeys.every((key) => {
    const value = config[key];
    return typeof value === "string" && value.trim() && !value.includes("PASTE_");
  });
  const sessionKey = window.AUTH_SESSION_KEY || "swHarumAuthSession";
  const collectionName = window.AUTH_COLLECTION_NAME || "authUsers";
  const profileFolder = window.AUTH_PROFILE_FOLDER || "profiles";

  function cleanText(value) {
    return String(value ?? "").trim();
  }

  function normalizeKey(value) {
    return cleanText(value).toLowerCase().replace(/\s+/g, " ");
  }

  function toHex(buffer) {
    return Array.from(new Uint8Array(buffer))
      .map((byte) => byte.toString(16).padStart(2, "0"))
      .join("");
  }

  async function hashPassword(password, salt) {
    const encoder = new TextEncoder();
    const payload = encoder.encode(`${salt}:${password}`);
    const digest = await crypto.subtle.digest("SHA-256", payload);
    return toHex(digest);
  }

  function randomSalt() {
    const bytes = new Uint8Array(16);
    crypto.getRandomValues(bytes);
    return toHex(bytes);
  }

  if (!window.firebase || !hasValidConfig) {
    window.authService = {
      isReady: () => false,
      async registerUser() {
        throw new Error("Firebase config belum diisi.");
      },
      async signIn() {
        throw new Error("Firebase config belum diisi.");
      },
      async loadAccount() {
        throw new Error("Firebase config belum diisi.");
      },
      async getSessionAccount() {
        return null;
      },
      async updateAccount() {
        throw new Error("Firebase config belum diisi.");
      },
      async changePassword() {
        throw new Error("Firebase config belum diisi.");
      },
      signOut() {
        localStorage.removeItem(sessionKey);
      },
      hashPassword,
    };
    return;
  }

  if (!firebase.apps.length) {
    firebase.initializeApp(config);
  }

  const db = window.firebaseService && window.firebaseService.db ? window.firebaseService.db : firebase.firestore();
  const storage = window.firebaseService && window.firebaseService.storage ? window.firebaseService.storage : firebase.storage();

  function publicAccount(account) {
    if (!account) return null;
    const { passwordHash, passwordSalt, ...safeAccount } = account;
    return safeAccount;
  }

  function saveSession(account) {
    const safeAccount = publicAccount(account);
    if (!safeAccount) return;
    localStorage.setItem(
      sessionKey,
      JSON.stringify({
        id: safeAccount.id,
        role: safeAccount.role,
        username: safeAccount.username,
      }),
    );
  }

  function signOut() {
    localStorage.removeItem(sessionKey);
  }

  async function loadAccount(accountId) {
    if (!accountId) return null;
    const snapshot = await db.collection(collectionName).doc(String(accountId)).get();
    if (!snapshot.exists) return null;
    return { id: snapshot.id, ...snapshot.data() };
  }

  async function findAccountByUsername(username) {
    const usernameKey = normalizeKey(username);
    if (!usernameKey) return null;
    const snapshot = await db.collection(collectionName).where("usernameKey", "==", usernameKey).limit(1).get();
    if (snapshot.empty) return null;
    const doc = snapshot.docs[0];
    return { id: doc.id, ...doc.data() };
  }

  async function getSessionAccount() {
    try {
      const raw = localStorage.getItem(sessionKey);
      if (!raw) return null;
      const parsed = JSON.parse(raw);
      if (!parsed || !parsed.id) return null;
      const account = await loadAccount(parsed.id);
      return publicAccount(account);
    } catch {
      return null;
    }
  }

  async function registerUser(payload) {
    const displayName = cleanText(payload.displayName);
    const username = cleanText(payload.username);
    const password = String(payload.password ?? "");

    if (!displayName) {
      throw new Error("Nama tampilan wajib diisi.");
    }
    if (!username) {
      throw new Error("Nama pengguna wajib diisi.");
    }
    if (password.length < 6) {
      throw new Error("Password minimal 6 karakter.");
    }

    const existingAccount = await findAccountByUsername(username);
    if (existingAccount) {
      throw new Error("Nama pengguna sudah dipakai.");
    }

    const salt = randomSalt();
    const passwordHash = await hashPassword(password, salt);
    const ref = db.collection(collectionName).doc();
    const record = {
      displayName,
      username,
      usernameKey: normalizeKey(username),
      role: "user",
      phone: cleanText(payload.phone),
      email: cleanText(payload.email),
      bio: "",
      shopName: "",
      dashboardTheme: "dark",
      profilePhotoUrl: "",
      isOver21: !!payload.isOver21,
      passwordHash,
      passwordSalt: salt,
      createdAt: firebase.firestore.FieldValue.serverTimestamp(),
      updatedAt: firebase.firestore.FieldValue.serverTimestamp(),
    };

    await ref.set(record);
    const storedAccount = { id: ref.id, ...record };
    saveSession(storedAccount);
    return publicAccount(storedAccount);
  }

  async function signIn(payload) {
    const username = cleanText(payload.username);
    const password = String(payload.password ?? "");
    const expectedRole = cleanText(payload.role) || "user";

    if (!username) {
      throw new Error("Nama pengguna wajib diisi.");
    }
    if (!password) {
      throw new Error("Password wajib diisi.");
    }

    const account = await findAccountByUsername(username);
    if (!account || account.role !== expectedRole) {
      throw new Error(expectedRole === "admin" ? "Akun admin tidak ditemukan." : "Akun belum terdaftar.");
    }

    const passwordHash = await hashPassword(password, account.passwordSalt || "");
    if (passwordHash !== account.passwordHash) {
      throw new Error("Password salah.");
    }

    saveSession(account);
    return publicAccount(account);
  }

  async function uploadProfilePhoto(accountId, file) {
    if (!file) return "";
    const fileName = cleanText(file.name || "profile-image").replace(/[^a-zA-Z0-9._-]+/g, "-");
    const safeName = `${Date.now()}-${fileName || "profile-image"}`;
    const imageRef = storage.ref(`${profileFolder}/${String(accountId)}/${safeName}`);
    await imageRef.put(file);
    return imageRef.getDownloadURL();
  }

  async function updateAccount(accountId, updates = {}, file) {
    const ref = db.collection(collectionName).doc(String(accountId));
    const snapshot = await ref.get();
    if (!snapshot.exists) {
      throw new Error("Akun tidak ditemukan.");
    }

    const current = { id: snapshot.id, ...snapshot.data() };
    const nextUsername = cleanText(updates.username) || current.username || "";
    const nextUsernameKey = normalizeKey(nextUsername);

    if (nextUsernameKey && nextUsernameKey !== current.usernameKey) {
      const duplicate = await findAccountByUsername(nextUsername);
      if (duplicate && duplicate.id !== current.id) {
        throw new Error("Nama pengguna sudah dipakai.");
      }
    }

    let profilePhotoUrl = cleanText(updates.profilePhotoUrl) || current.profilePhotoUrl || "";
    if (file) {
      profilePhotoUrl = await uploadProfilePhoto(current.id, file);
    }

    const payload = {
      displayName: cleanText(updates.displayName) || current.displayName || current.username || "",
      username: nextUsername || current.username || "",
      usernameKey: nextUsernameKey || current.usernameKey || normalizeKey(current.username || ""),
      phone: cleanText(updates.phone) || current.phone || "",
      email: cleanText(updates.email) || current.email || "",
      bio: cleanText(updates.bio) || current.bio || "",
      shopName: cleanText(updates.shopName) || current.shopName || "",
      dashboardTheme: updates.dashboardTheme === "light" ? "light" : updates.dashboardTheme === "dark" ? "dark" : current.dashboardTheme || "dark",
      profilePhotoUrl,
      updatedAt: firebase.firestore.FieldValue.serverTimestamp(),
    };

    await ref.set(payload, { merge: true });
    return publicAccount({ ...current, ...payload });
  }

  async function changePassword(accountId, currentPassword, nextPassword) {
    const ref = db.collection(collectionName).doc(String(accountId));
    const snapshot = await ref.get();
    if (!snapshot.exists) {
      throw new Error("Akun tidak ditemukan.");
    }

    const account = snapshot.data();
    const verifiedHash = await hashPassword(String(currentPassword ?? ""), account.passwordSalt || "");
    if (verifiedHash !== account.passwordHash) {
      throw new Error("Password saat ini salah.");
    }

    const newPassword = String(nextPassword ?? "");
    if (newPassword.length < 6) {
      throw new Error("Password baru minimal 6 karakter.");
    }

    const salt = randomSalt();
    await ref.set(
      {
        passwordSalt: salt,
        passwordHash: await hashPassword(newPassword, salt),
        updatedAt: firebase.firestore.FieldValue.serverTimestamp(),
      },
      { merge: true },
    );
  }

  window.authService = {
    isReady: () => true,
    registerUser,
    signIn,
    loadAccount,
    getSessionAccount,
    updateAccount,
    changePassword,
    signOut,
    saveSession,
    uploadProfilePhoto,
    hashPassword,
    db,
    storage,
    collectionName,
  };
})();