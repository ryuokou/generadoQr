// Elementos del DOM
const urlInput = document.getElementById('urlInput');
const sizeSelect = document.getElementById('sizeSelect');
const colorInput = document.getElementById('colorInput');
const generateBtn = document.getElementById('generateBtn');
const qrContainer = document.getElementById('qrContainer');
const downloadSection = document.getElementById('downloadSection');
const downloadBtn = document.getElementById('downloadBtn');
const clearBtn = document.getElementById('clearBtn');

let currentQRCanvas = null;

// Función para validar URL
function isValidURL(string) {
    try {
        new URL(string);
        return true;
    } catch (_) {
        return false;
    }
}

// Función para generar código QR
async function generateQR() {
    const url = urlInput.value.trim();
    const size = parseInt(sizeSelect.value);
    const color = colorInput.value;

    // Validar entrada
    if (!url) {
        showError(urlInput, 'Por favor ingresa una URL');
        return;
    }

    if (!isValidURL(url)) {
        showError(urlInput, 'Por favor ingresa una URL válida');
        return;
    }

    // Mostrar estado de carga
    generateBtn.textContent = 'Generando...';
    generateBtn.disabled = true;
    clearError(urlInput);

    try {
        // Limpiar contenedor
        qrContainer.innerHTML = '';
        
        // Generar QR
        const canvas = await QRCode.toCanvas(url, {
            width: size,
            height: size,
            color: {
                dark: color,
                light: '#FFFFFF'
            },
            margin: 2,
            errorCorrectionLevel: 'M'
        });

        // Añadir canvas al contenedor
        qrContainer.appendChild(canvas);
        qrContainer.classList.add('has-qr');
        currentQRCanvas = canvas;

        // Mostrar botones de descarga
        downloadSection.style.display = 'flex';

        // Mostrar éxito
        showSuccess(urlInput);

    } catch (error) {
        console.error('Error generando QR:', error);
        qrContainer.innerHTML = '<p class="placeholder" style="color: #dc3545;">Error al generar el código QR</p>';
        showError(urlInput, 'Error al generar el código QR');
    } finally {
        generateBtn.textContent = 'Generar Código QR';
        generateBtn.disabled = false;
    }
}

// Función para descargar QR
function downloadQR() {
    if (!currentQRCanvas) return;

    // Crear enlace de descarga
    const link = document.createElement('a');
    link.download = `qr-code-${Date.now()}.png`;
    link.href = currentQRCanvas.toDataURL();
    link.click();
}

// Función para limpiar
function clearQR() {
    qrContainer.innerHTML = '<p class="placeholder">El código QR aparecerá aquí</p>';
    qrContainer.classList.remove('has-qr');
    downloadSection.style.display = 'none';
    currentQRCanvas = null;
    urlInput.value = '';
    clearError(urlInput);
}

// Funciones de UI para errores y éxitos
function showError(element, message) {
    element.classList.add('error');
    element.classList.remove('success');
    
    // Remover mensaje anterior si existe
    const existingError = element.parentNode.querySelector('.error-message');
    if (existingError) {
        existingError.remove();
    }
    
    // Crear nuevo mensaje de error
    const errorDiv = document.createElement('div');
    errorDiv.className = 'error-message';
    errorDiv.style.color = '#dc3545';
    errorDiv.style.fontSize = '14px';
    errorDiv.style.marginTop = '5px';
    errorDiv.textContent = message;
    
    element.parentNode.appendChild(errorDiv);
}

function showSuccess(element) {
    element.classList.add('success');
    element.classList.remove('error');
    clearError(element);
}

function clearError(element) {
    element.classList.remove('error');
    const errorMessage = element.parentNode.querySelector('.error-message');
    if (errorMessage) {
        errorMessage.remove();
    }
}

// Event listeners
generateBtn.addEventListener('click', generateQR);
downloadBtn.addEventListener('click', downloadQR);
clearBtn.addEventListener('click', clearQR);

// Generar QR al presionar Enter en el input
urlInput.addEventListener('keypress', (e) => {
    if (e.key === 'Enter') {
        generateQR();
    }
});

// Limpiar errores cuando el usuario comienza a escribir
urlInput.addEventListener('input', () => {
    if (urlInput.classList.contains('error')) {
        clearError(urlInput);
    }
});

// Regenerar QR automáticamente cuando cambian las opciones (opcional)
sizeSelect.addEventListener('change', () => {
    if (currentQRCanvas && urlInput.value.trim()) {
        generateQR();
    }
});

colorInput.addEventListener('change', () => {
    if (currentQRCanvas && urlInput.value.trim()) {
        generateQR();
    }
});

// Mensaje de bienvenida en consola
console.log('🔗 Generador de Códigos QR cargado correctamente');