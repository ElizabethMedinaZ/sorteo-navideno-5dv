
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

    setCargando(true);
    setMensaje("");
    setResultado("");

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
          disabled={cargando || !nombre || restantes === 0}
        >
          {cargando
            ? "Preparando tu sorpresa..."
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

        <div className="lista">
          <h3>🎄 Estado del sorteo</h3>

          {participantes.map((persona) => (
            <div className="participante" key={persona}>
              <span>{persona}</span>

              <span
                className={
                  completados.includes(persona)
                    ? "estado listo"
                    : "estado pendiente"
                }
              >
                {completados.includes(persona)
                  ? "✓ Participó"
                  : "Pendiente"}
              </span>
            </div>
          ))}
        </div>

        <footer>
          Hecho con ❣ para 5DV
        </footer>

      </section>
    </main>
  );
}

export default App;
