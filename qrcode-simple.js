// Generador de QR simplificado usando QR Server API
var QRCode = (function() {
  'use strict';
  
  function toCanvas(text, options) {
    return new Promise(function(resolve, reject) {
      try {
        options = options || {};
        var size = options.width || options.height || 200;
        var canvas = document.createElement('canvas');
        canvas.width = size;
        canvas.height = size;
        
        var ctx = canvas.getContext('2d');
        
        // Crear imagen temporal para cargar el QR
        var img = new Image();
        img.crossOrigin = 'anonymous';
        
        img.onload = function() {
          // Limpiar canvas
          ctx.clearRect(0, 0, size, size);
          
          // Fondo blanco
          ctx.fillStyle = (options.color && options.color.light) || '#FFFFFF';
          ctx.fillRect(0, 0, size, size);
          
          // Si es un color personalizado, necesitamos procesar la imagen
          if (options.color && options.color.dark && options.color.dark !== '#000000') {
            // Dibujar imagen original
            ctx.drawImage(img, 0, 0, size, size);
            
            // Cambiar color negro a color personalizado
            var imageData = ctx.getImageData(0, 0, size, size);
            var data = imageData.data;
            var targetColor = hexToRgb(options.color.dark);
            
            for (var i = 0; i < data.length; i += 4) {
              // Si el pixel es negro (o muy oscuro), cambiarlo al color deseado
              if (data[i] < 50 && data[i + 1] < 50 && data[i + 2] < 50) {
                data[i] = targetColor.r;     // Red
                data[i + 1] = targetColor.g; // Green
                data[i + 2] = targetColor.b; // Blue
              }
            }
            
            ctx.putImageData(imageData, 0, 0);
          } else {
            // Dibujar imagen directamente
            ctx.drawImage(img, 0, 0, size, size);
          }
          
          resolve(canvas);
        };
        
        img.onerror = function() {
          reject(new Error('Error al cargar el código QR'));
        };
        
        // Generar QR usando API pública
        var encodedText = encodeURIComponent(text);
        img.src = 'https://api.qrserver.com/v1/create-qr-code/?size=' + size + 'x' + size + '&data=' + encodedText;
        
      } catch (error) {
        reject(error);
      }
    });
  }
  
  function hexToRgb(hex) {
    var result = /^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i.exec(hex);
    return result ? {
      r: parseInt(result[1], 16),
      g: parseInt(result[2], 16),
      b: parseInt(result[3], 16)
    } : {r: 0, g: 0, b: 0};
  }
  
  return {
    toCanvas: toCanvas
  };
})();

// Exponer globalmente
if (typeof window !== 'undefined') {
  window.QRCode = QRCode;
}