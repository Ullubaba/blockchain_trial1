// Express server for Tourist ID blockchain
const express = require('express');
const bodyParser = require('body-parser');
const cors = require('cors');
const Blockchain = require('./blockchain');
const Block = require('./block');
const crypto = require('crypto');

const app = express();
app.use(cors());
app.use(bodyParser.json());

const blockchain = new Blockchain();

// Simple PoW mining
function mineBlock(block, difficulty = 3) {
    while (block.hash.substring(0, difficulty) !== Array(difficulty + 1).join('0')) {
        block.nonce++;
        block.hash = block.calculateHash();
    }
    return block;
}

// Register Tourist
app.post('/registerTourist', (req, res) => {
    const { name, govtId, itinerary, emergencyContact } = req.body;
    // Generate RSA key pair
    const { publicKey, privateKey } = crypto.generateKeyPairSync('rsa', {
        modulusLength: 2048,
    });
    // Encrypt data with AES
    const aesKey = crypto.randomBytes(32);
    const iv = crypto.randomBytes(16);
    const cipher = crypto.createCipheriv('aes-256-cbc', aesKey, iv);
    let encryptedData = cipher.update(JSON.stringify({ name, govtId, itinerary, emergencyContact }), 'utf8', 'hex');
    encryptedData += cipher.final('hex');
    // Hash govtId
    const govtIdHash = crypto.createHash('sha256').update(govtId).digest('hex');
    // Digital signature
    const sign = crypto.createSign('SHA256');
    sign.update(encryptedData);
    sign.end();
    const signature = sign.sign(privateKey, 'hex');
    // Block data
    const blockData = {
        encryptedData,
        govtIdHash,
        itinerary,
        emergencyContact,
        publicKey: publicKey.export({ type: 'pkcs1', format: 'pem' }),
        signature,
        aesKey: aesKey.toString('hex'),
        iv: iv.toString('hex'),
    };
    const block = new Block(blockchain.chain.length, Date.now(), blockData, blockchain.getLatestBlock().hash);
    mineBlock(block);
    blockchain.addBlock(block);
    res.json({
        touristId: block.hash,
        publicKey: blockData.publicKey,
        signature,
    });
});

// Verify Tourist
app.get('/verifyTourist/:id', (req, res) => {
    const block = blockchain.chain.find(b => b.hash === req.params.id);
    if (!block) return res.status(404).json({ error: 'Tourist not found' });
    res.json({
        index: block.index,
        timestamp: block.timestamp,
        publicKey: block.data.publicKey,
        signature: block.data.signature,
        itinerary: block.data.itinerary,
    });
});

// Emergency Access
app.get('/emergencyAccess/:id', (req, res) => {
    const block = blockchain.chain.find(b => b.hash === req.params.id);
    if (!block) return res.status(404).json({ error: 'Tourist not found' });
    // Decrypt data
    const decipher = crypto.createDecipheriv('aes-256-cbc', Buffer.from(block.data.aesKey, 'hex'), Buffer.from(block.data.iv, 'hex'));
    let decrypted = decipher.update(block.data.encryptedData, 'hex', 'utf8');
    decrypted += decipher.final('utf8');
    res.json({
        decryptedData: JSON.parse(decrypted),
        emergencyContact: block.data.emergencyContact,
    });
});

app.listen(3000, () => console.log('Server running on port 3000'));
