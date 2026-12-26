import { menu, detalhes } from "./pagina.js";
import { vela } from "./vela.js";
import { carta } from "./carta.js";
import { livro } from "./livro.js";

menu();
detalhes();
vela();
carta();
if (!matchMedia("(prefers-reduced-motion: reduce)").matches) livro();
