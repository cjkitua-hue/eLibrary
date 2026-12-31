// router.js: maps view names to view classes. Each visit builds a fresh view.
export default class Router {
  constructor({ container, eventBus, views, services = {} }) {
    this.container = container;
    this.eventBus = eventBus;
    this.views = views;
    this.services = services;
    this.currentView = null;
    this.currentViewName = null;
    this.goDashboard = () => this.navigate("dashboard");
    this.eventBus.on("router:go-dashboard", this.goDashboard);
    this.navigate("dashboard");
  }

  navigate(viewName, params = {}) {
    if (!this.views[viewName]) {
      throw new Error(`Router: view "${viewName}" not registered`);
    }
    this.currentView?.destroy?.();
    this.container.innerHTML = "";
    this.currentViewName = viewName;
    this.currentView = new this.views[viewName]({
      container: this.container,
      eventBus: this.eventBus,
      params,
      ...this.services
    });
    this.eventBus.emit("router:navigated", { view: viewName, params });
  }

  getCurrentView() {
    return this.currentViewName;
  }

  backToDashboard() {
    this.navigate("dashboard");
  }

  destroy() {
    this.currentView?.destroy?.();
    this.eventBus.off("router:go-dashboard", this.goDashboard);
    this.container.innerHTML = "";
  }
}
