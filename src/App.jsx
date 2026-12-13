
import { useEffect, useState } from "react";
import { consultarEstado, enviarSorteo } from "./api";
import "./App.css";

function App() {
  const [participantes, setParticipantes] = useState([]);
  const [completados, setCompletados] = useState([]);
  const [nombre, setNombre] = useState("");
  const [resultado, setResultado] = useState("");
  const [cargando, setCargando] = useState(false);
  const [mensaje, setMensaje] = useState("");
  const [restantes, setRestantes] = useState(43);

  async function actualizarEstado() {
    try {
      const datos = await consultarEstado();

      setParticipantes(datos.participantes);
      setCompletados(datos.completados);
      setRestantes(datos.restantes);
    } catch (error) {
      setMensaje(error.message);
    }
  }

  useEffect(() => {
    actualizarEstado();

    const intervalo = setInterval(actualizarEstado, 10000);

    return () => clearInterval(intervalo);
  }, []);

  async function realizarSorteo() {
    if (!nombre) {
      setMensaje("Primero selecciona tu nombre.");
      return;
    }

    // Evitar repetir el sorteo desde esta pantalla.
    if (completados.includes(nombre)) {
      setMensaje(
        "Este participante ya realizó su sorteo. No puede cambiar su asignación."
      );
      return;
    }

    setCargando(true);
    setMensaje("");

    try {
      const datos = await enviarSorteo(nombre);

      setResultado(datos.resultado);

      setMensaje(
        datos.repetido
          ? "Este es el resultado que ya te había tocado."
          : "¡Tu sorteo se realizó correctamente!"
      );

      await actualizarEstado();

    } catch (error) {
      setMensaje(error.message);

    } finally {
      setCargando(false);
    }
  }

  const sorteoBloqueado =
    cargando || !nombre || completados.includes(nombre);

  return (
    <main className="pagina">
      <div className="nieve">❄ ❅ ❄ ❅ ❄</div>

      <section className="contenedor">

        <div className="adorno">🎄</div>

        <p className="subtitulo">
          UNA SORPRESA TE ESPERA
        </p>

        <h1>Sorteo navideño</h1>
        <h2>5DV</h2>

        <p className="descripcion">
          ¡La magia de la Navidad llegó!
          Descubre quién será tu persona especial.
        </p>

        <div className="separador">
          ✦ 🎁 ✦
        </div>

        <label htmlFor="participante">
          Selecciona tu nombre
        </label>

        <select
          id="participante"
          value={nombre}
          disabled={cargando}
          onChange={(e) => {
            setNombre(e.target.value);
            setResultado("");
            setMensaje("");
          }}
        >
          <option value="">
            -- Elige tu nombre --
          </option>

          {participantes.map((persona) => (
            <option key={persona} value={persona}>
              {persona}
              {completados.includes(persona)
                ? " (Ya participó)"
                : ""}
            </option>
          ))}
        </select>

        <button
          onClick={realizarSorteo}
          disabled={sorteoBloqueado}
        >
          {cargando
            ? "Preparando tu sorpresa..."
            : completados.includes(nombre)
            ? "✓ SORTEO REALIZADO"
            : "🎁 REALIZAR SORTEO"}
        </button>

        {mensaje && (
          <p className="mensaje">{mensaje}</p>
        )}

        {resultado && (
          <div className="resultado">
            <p>¡TE TOCÓ!</p>
            <h3>{resultado}</h3>
            <span>🎅 ¡Felices fiestas! 🎄</span>
          </div>
        )}

        <div className="estadisticas">
          <div>
            <strong>{completados.length}</strong>
            <span>Participantes</span>
          </div>

          <div>
            <strong>{restantes}</strong>
            <span>Faltan</span>
          </div>
        </div>

        <footer>
          Hecho con ❣ para 5DV
        </footer>

      </section>
    </main>
  );
}

export default App;
