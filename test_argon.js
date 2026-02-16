const argon2 = require('argon2');

(async () => {
    try {
        console.log("Hashing...");
        const hash = await argon2.hash("password123");
        console.log("Hash:", hash);

        console.log("Verifying...");
        const valid = await argon2.verify(hash, "password123");
        console.log("Valid:", valid);
    } catch (e) {
        console.error("Argon2 Error:", e);
    }
})();
