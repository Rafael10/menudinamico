let menu = JSON.parse(localStorage.getItem("menu")) || [
  { id: 1, nombre: "Inicio", enlace: "/inicio" },
  { id: 2, nombre: "Servicios", enlace: "#", submenu: [
    { id: 3, nombre: "Web", enlace: "/web" }
  ]}
];

function guardar(){
  localStorage.setItem("menu", JSON.stringify(menu));
}

function generarID(){
  return Date.now();
}

function render(){
  document.getElementById("menu").innerHTML = "";
  document.getElementById("menu").appendChild(crearLista(menu));
  cargarPadres();
}

function crearLista(items){
  const ul = document.createElement("ul");

  items.forEach(item=>{
    const li = document.createElement("li");

    const a = document.createElement("a");

  a.innerHTML = item.icono 
  ? `<i class="${item.icono}"></i> ${item.nombre}`
  : item.nombre;

    a.href = item.enlace;

    a.onclick = (e)=>{
      if(item.enlace === "#"){
        e.preventDefault();
        li.classList.toggle("open");
      }
    }

    li.appendChild(a);

    // botones
    const del = document.createElement("button");
    del.textContent = "X";
    del.className = "delete";
    del.onclick = ()=> eliminar(item.id);

    const edit = document.createElement("button");
    edit.textContent = "✏️";
    edit.className = "edit";
    edit.onclick = ()=> editar(item.id);

    li.appendChild(del);
    li.appendChild(edit);

    if(item.submenu){
      li.appendChild(crearLista(item.submenu));
    }

    ul.appendChild(li);
  });

  return ul;
}

function agregar(nombre,enlace,padreId){
  const nuevo = { id: generarID(), nombre, enlace };

  if(!padreId){
    menu.push(nuevo);
  } else {
    insertarEn(menu, parseInt(padreId), nuevo);
  }

  guardar();
  render();
}

function insertarEn(lista,id,nuevo){
  lista.forEach(item=>{
    if(item.id === id){
      if(!item.submenu) item.submenu = [];
      item.submenu.push(nuevo);
    } else if(item.submenu){
      insertarEn(item.submenu,id,nuevo);
    }
  });
}

function eliminar(id){
  menu = eliminarRec(menu,id);
  guardar();
  render();
}

function eliminarRec(lista,id){
  return lista
    .filter(i=>i.id !== id)
    .map(i=>{
      if(i.submenu) i.submenu = eliminarRec(i.submenu,id);
      return i;
    });
}

function editar(id){
  const nuevoNombre = prompt("Nuevo nombre:");
  if(!nuevoNombre) return;

  actualizar(menu,id,nuevoNombre);
  guardar();
  render();
}

function actualizar(lista,id,nombre){
  lista.forEach(i=>{
    if(i.id === id) i.nombre = nombre;
    if(i.submenu) actualizar(i.submenu,id,nombre);
  });
}

function cargarPadres(){
  const select = document.getElementById("padre");
  select.innerHTML = '<option value="">Sin padre</option>';
  recorrer(menu, select);
}

function recorrer(lista, select, pref=""){
  lista.forEach(i=>{
    const opt = document.createElement("option");
    opt.value = i.id;
    opt.textContent = pref + i.nombre;
    select.appendChild(opt);

    if(i.submenu) recorrer(i.submenu,select,pref+"-- ");
  });
}

// formulario

document.getElementById("form").onsubmit = (e)=>{
  e.preventDefault();

  const nombre = document.getElementById("nombre").value;
  const enlace = document.getElementById("enlace").value;
  const padre = document.getElementById("padre").value;

  if(!enlace.startsWith("/") && enlace !== "#"){
    alert("Enlace inválido");
    return;
  }

  agregar(nombre,enlace,padre);
  e.target.reset();
};

render();





document.getElementById("buscador").addEventListener("input", function() {
  const texto = this.value.toLowerCase();
  filtrar(menu, texto);
});

function filtrar(lista, texto) {
  const filtrado = lista.filter(item => 
    item.nombre.toLowerCase().includes(texto) ||
    (item.submenu && filtrar(item.submenu, texto).length > 0)
  ).map(item => {
    if (item.submenu) {
      return { ...item, submenu: filtrar(item.submenu, texto) };
    }
    return item;
  });

  const nav = document.getElementById("menu");
  nav.innerHTML = "";
  nav.appendChild(crearLista(filtrado));
}
