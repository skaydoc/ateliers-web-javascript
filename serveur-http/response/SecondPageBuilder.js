import HtmlResponseBuilder from './HtmlResponseBuilder.js';

export default class SecondPageBuilder extends HtmlResponseBuilder {
  buildBody() {
    this.res.write(`
      <h1>Second</h1>
      <p>Bienvenue sur la page /second</p>
      <img src="./public/img/timoleon_oceanie.jpeg" alt="timoleon bien sur">
    `);
  }
}
