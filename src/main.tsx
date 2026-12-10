import { render } from "preact";
import { App } from "./app";
import styles from "./app.module.scss";

const app = document.createElement("div");
app.id = styles.pch;
document.body.append(app);

render(<App />, app);
