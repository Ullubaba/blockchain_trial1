// Blockchain class for Tourist ID blockchain
const Block = require('./block');
const fs = require('fs');

class Blockchain {
    constructor() {
        this.chain = [this.createGenesisBlock()];
    }

    createGenesisBlock() {
        return new Block(0, Date.now(), {genesis: true}, '0');
    }

    getLatestBlock() {
        return this.chain[this.chain.length - 1];
    }

    addBlock(newBlock) {
        newBlock.previousHash = this.getLatestBlock().hash;
        newBlock.hash = newBlock.calculateHash();
        this.chain.push(newBlock);
        this.saveChain();
    }

    isChainValid() {
        for (let i = 1; i < this.chain.length; i++) {
            const currentBlock = this.chain[i];
            const previousBlock = this.chain[i - 1];
            if (currentBlock.hash !== currentBlock.calculateHash()) return false;
            if (currentBlock.previousHash !== previousBlock.hash) return false;
        }
        return true;
    }

    saveChain() {
        fs.writeFileSync('blockchain.json', JSON.stringify(this.chain, null, 2));
    }

    loadChain() {
        if (fs.existsSync('blockchain.json')) {
            const data = fs.readFileSync('blockchain.json');
            this.chain = JSON.parse(data);
        }
    }
}

module.exports = Blockchain;
