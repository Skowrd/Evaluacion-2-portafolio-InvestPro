document.addEventListener('DOMContentLoaded', () => {
    const formulario = document.getElementById('formulario-inversion');
    
    formulario.addEventListener('submit', function(e) {
        e.preventDefault(); 
        procesarPortafolio();
    });
});

function procesarPortafolio() {
    const errores = [];
    
    
    const nombreCliente = document.getElementById('cliente_nombre').value.trim();
    const capitalTotal = parseFloat(document.getElementById('capital_total').value);

    
    if (nombreCliente === "") {
        errores.push("El nombre del cliente no puede estar vacío."); 
    }
    if (isNaN(capitalTotal) || capitalTotal <= 0) {
        errores.push("El capital total debe ser un número mayor que 0."); 
    }

    
    const instrumentos = [];
    let sumaPorcentajes = 0; // Acumulador
    let rentabilidadPonderadaTotal = 0;

    for (let i = 1; i <= 4; i++) {
        const nombre = document.getElementById(`inst${i}_nombre`).value.trim();
        const porcentaje = parseFloat(document.getElementById(`inst${i}_porcentaje`).value);
        const rentabilidad = parseFloat(document.getElementById(`inst${i}_rentabilidad`).value);

        // Validaciones de rango
        if (isNaN(porcentaje) || porcentaje < 0 || porcentaje > 100) {
            errores.push(`El % asignado al instrumento ${i} debe estar entre 0 y 100.`);
        } else {
            sumaPorcentajes += porcentaje; 
        }

        if (isNaN(rentabilidad) || rentabilidad < -20 || rentabilidad > 50) {
            errores.push(`La rentabilidad del instrumento ${i} debe estar entre -20 y 50.`);
        }

        instrumentos.push({ nombre, porcentaje, rentabilidad });
    }

    
    if (sumaPorcentajes !== 100 && !isNaN(sumaPorcentajes)) {
        errores.push(`Los porcentajes deben sumar 100% (actual: ${sumaPorcentajes}%).`);
    }

    
    const divErrores = document.getElementById('contenedor-errores');
    const divResultados = document.getElementById('area-resultados');

    if (errores.length > 0) {
        divErrores.innerHTML = errores.join('<br>');
        divErrores.classList.remove('oculto');
        divResultados.classList.add('oculto');
        return; 
    } else {
        divErrores.classList.add('oculto');
    }

    
    let detalleHTML = '<ul>';
    
    instrumentos.forEach(inst => {
        
        const montoAsignado = capitalTotal * (inst.porcentaje / 100);
        rentabilidadPonderadaTotal += (inst.porcentaje * inst.rentabilidad / 100);
        
       
        detalleHTML += `<li><span>${inst.nombre}</span> <strong>${formatearMoneda(montoAsignado)}</strong></li>`;
    });
    detalleHTML += '</ul>';

    // Valor final
    const valorFinal = capitalTotal * (1 + (rentabilidadPonderadaTotal / 100));

    
    let categoria = "";
    let claseColor = "";

    if (rentabilidadPonderadaTotal >= 10) {
        categoria = "🚀 Portafolio Agresivo";
        claseColor = "cat-agresivo";
    } else if (rentabilidadPonderadaTotal >= 5 && rentabilidadPonderadaTotal < 10) {
        categoria = "⚖️ Portafolio Equilibrado";
        claseColor = "cat-equilibrado";
    } else if (rentabilidadPonderadaTotal >= 0 && rentabilidadPonderadaTotal < 5) {
        categoria = "🛡️ Portafolio Conservador";
        claseColor = "cat-conservador";
    } else {
        categoria = "⚠️ Portafolio en Riesgo";
        claseColor = "cat-riesgo";
    }

    
    document.getElementById('detalle-instrumentos').innerHTML = detalleHTML;
    document.getElementById('res_rentabilidad').textContent = rentabilidadPonderadaTotal.toFixed(2) + '%';
    document.getElementById('res_valor_final').textContent = formatearMoneda(valorFinal);
    
    const spanCategoria = document.getElementById('res_categoria');
    spanCategoria.textContent = categoria;
    spanCategoria.className = claseColor; 

    const cajaResultado = document.querySelector('.resultado-destacado');
    cajaResultado.className = `resultado-destacado ${claseColor}`; 

    divResultados.classList.remove('oculto');
}


function formatearMoneda(valor) {
    return new Intl.NumberFormat('es-CL', {
        style: 'currency',
        currency: 'CLP',
        maximumFractionDigits: 0
    }).format(valor);
}