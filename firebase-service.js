(function () {
  const config = window.FIREBASE_CONFIG || {};
  const requiredKeys = ["apiKey", "authDomain", "projectId", "storageBucket", "messagingSenderId", "appId"];
  const hasValidConfig = requiredKeys.every((key) => {
    const value = config[key];
    return typeof value === "string" && value.trim() && !value.includes("PASTE_");
  });
  const cloudinaryCloudName = window.CLOUDINARY_CLOUD_NAME || "";
  const cloudinaryUploadPreset = window.CLOUDINARY_UPLOAD_PRESET || "";
  const hasValidCloudinaryConfig =
    typeof cloudinaryCloudName === "string" &&
    cloudinaryCloudName.trim() &&
    !cloudinaryCloudName.includes("PASTE_") &&
    typeof cloudinaryUploadPreset === "string" &&
    cloudinaryUploadPreset.trim() &&
    !cloudinaryUploadPreset.includes("PASTE_");

  if (!window.firebase || !hasValidConfig) {
    window.firebaseService = {
      isReady: () => false,
      async listProducts() {
        return [];
      },
      async saveProduct() {
        throw new Error("Firebase config belum diisi.");
      },
      async deleteProduct() {
        throw new Error("Firebase config belum diisi.");
      },
      async uploadImage() {
        throw new Error("Firebase config belum diisi.");
      },
    };
    return;
  }

  if (!firebase.apps.length) {
    firebase.initializeApp(config);
  }

  const db = firebase.firestore();
  const storage = firebase.storage();
  const collectionName = window.FIREBASE_COLLECTION_NAME || "products";
  const storageFolder = window.FIREBASE_STORAGE_FOLDER || "products";

  function parsePrice(value) {
    const digitsOnly = String(value ?? "").replace(/\D+/g, "");
    return digitsOnly ? Number(digitsOnly) : 0;
  }

  async function uploadImageToCloudinary(file) {
    const formData = new FormData();
    formData.append("file", file);
    formData.append("upload_preset", cloudinaryUploadPreset);

    const response = await fetch(`https://api.cloudinary.com/v1_1/${cloudinaryCloudName}/image/upload`, {
      method: "POST",
      body: formData,
    });

    if (!response.ok) {
      const errorBody = await response.text();
      const enhancedError = new Error(
        `Cloudinary upload gagal: ${response.status} ${response.statusText}${errorBody ? ` - ${errorBody}` : ""}`,
      );
      enhancedError.code = "cloudinary/upload-failed";
      throw enhancedError;
    }

    const payload = await response.json();
    if (!payload.secure_url) {
      const enhancedError = new Error("Cloudinary tidak mengembalikan secure_url.");
      enhancedError.code = "cloudinary/no-secure-url";
      throw enhancedError;
    }

    return payload.secure_url;
  }

  async function uploadImage(file) {
    if (hasValidCloudinaryConfig) {
      try {
        return await uploadImageToCloudinary(file);
      } catch (error) {
        const cloudinaryError = new Error(
          error && error.message
            ? error.message
            : "Upload Cloudinary gagal. Cek cloud_name dan unsigned upload preset.",
        );
        cloudinaryError.code = error && error.code ? error.code : "cloudinary/upload-failed";
        throw cloudinaryError;
      }
    }

    const safeName = `${Date.now()}-${file.name}`.replace(/\s+/g, "-");
    const imageRef = storage.ref(`${storageFolder}/${safeName}`);
    try {
      await imageRef.put(file);
      return imageRef.getDownloadURL();
    } catch (error) {
      const message = String(error && error.message ? error.message : "");
      const enhancedError = new Error(
        message || "Upload ke Firebase Storage gagal. Kemungkinan Storage butuh upgrade billing.",
      );
      enhancedError.code = error && error.code ? error.code : "storage/upload-failed";
      throw enhancedError;
    }
  }

  async function listProducts() {
    const snapshot = await db.collection(collectionName).get();
    return snapshot.docs.map((doc) => ({ id: doc.id, ...doc.data() }));
  }

  async function saveProduct(product, file) {
    const productId = product.id ? String(product.id) : db.collection(collectionName).doc().id;
    let image = product.image || product.imageUrl || "";

    if (file) {
      image = await uploadImage(file);
    }

    const payload = {
      name: product.name || "Produk Baru",
      category: product.category || "Aneka Rasa",
      price: parsePrice(product.price),
      stock: product.stock || "Ready",
      description: product.description || "",
      image,
      imageUrl: image,
      updatedAt: firebase.firestore.FieldValue.serverTimestamp(),
    };

    await db.collection(collectionName).doc(productId).set(payload, { merge: true });
    return productId;
  }

  async function deleteProduct(productId) {
    await db.collection(collectionName).doc(String(productId)).delete();
  }

  window.firebaseService = {
    isReady: () => true,
    listProducts,
    saveProduct,
    deleteProduct,
    uploadImage,
    hasCloudinaryConfig: () => hasValidCloudinaryConfig,
    db,
    storage,
    collectionName,
  };
})();
