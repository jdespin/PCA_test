const bcrypt = require('bcrypt');

const hash = '$2b$10$8ypMyMjOTUSpPMfFCL00FeaO3OmpZeDdXsJzUOldrfdr3/w7Vya3m';
const candidates = ['admin1996','Admin1996','admin','1234','123456','password','PCA','pca','Admin123','despin1996','00000001','Admin1234'];

(async () => {
  for (const p of candidates) {
    const ok = await bcrypt.compare(p, hash);
    console.log(`${p}: ${ok}`);
  }
})();
