
export function setupCounter(element) {
  let counter = 0

  const actualizarContador = (valor) => {
    counter = valor
    element.textContent = `Contador: ${counter}`
  }

  element.addEventListener('click', () => {
    actualizarContador(counter + 1)
  })

  actualizarContador(0)
}
