
const URL_APPS_SCRIPT =
  "https://script.google.com/macros/s/AKfycbx6aVNsFrfXhmQUT_ZufUcPYd4hFS3asE1idxw5BM5Si0SVlXEWxuPJiBsWAlD_8uKe_g/exec";

export function consultarEstado() {
  return jsonp("estado");
}

export function enviarSorteo(nombre) {
  return jsonp("sortear", { nombre });
}

function jsonp(accion, datos = {}) {
  return new Promise((resolve, reject) => {
    const callback =
      "sorteoCallback_" +
      Date.now() +
      "_" +
      Math.floor(Math.random() * 100000);

    const parametros = new URLSearchParams({
      accion,
      callback,
      ...datos
    });

    const script = document.createElement("script");
    script.src = `${URL_APPS_SCRIPT}?${parametros.toString()}`;

    const limpiar = () => {
      delete window[callback];
      script.remove();
    };

    const limite = setTimeout(() => {
      limpiar();
      reject(new Error("La conexión tardó demasiado. Intenta de nuevo."));
    }, 15000);

    window[callback] = (respuesta) => {
      clearTimeout(limite);
      limpiar();

      if (respuesta.ok) {
        resolve(respuesta);
      } else {
        reject(new Error(respuesta.mensaje || "Ocurrió un error."));
      }
    };

    script.onerror = () => {
      clearTimeout(limite);
      limpiar();
      reject(new Error("No se pudo conectar con el sorteo."));
    };

    document.body.appendChild(script);
  });
}
