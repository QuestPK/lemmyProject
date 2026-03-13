import { canCreateCommunity } from "@utils/roles";
import { Component } from "inferno";
import { GetSiteResponse } from "lemmy-js-client";
import { I18NextService, UserService } from "../../services";
import { Icon } from "../common/icon";
import { toast } from "../../toast";

interface HomeLeftSidebarProps {
  siteRes: GetSiteResponse;
  currentView: "home" | "popular" | "explore" | "create_post" | "create_community";
  onViewChange?: (view: "home" | "popular" | "explore" | "create_post" | "create_community") => void;
}

export class HomeLeftSidebar extends Component<HomeLeftSidebarProps, Record<string, never>> {
  render() {
    const { siteRes, currentView, onViewChange } = this.props;
    const person = UserService.Instance.myUserInfo?.local_user_view.person;
    const canCreate = canCreateCommunity(siteRes);

    const handleClick = (view: HomeLeftSidebarProps["currentView"]) => {
      onViewChange?.(view);
    };

    return (
      <nav className="home-left-sidebar d-flex flex-column">
        {/* Main navigation */}
        <section className="left-sidebar-section mb-1">
          <button
            className={`left-sidebar-item border-0 w-100 text-start ${currentView === "home" ? "active" : ""}`}
            onClick={() => handleClick("home")}
            style="text-align: left;"
          >
            <Icon icon="house" classes="left-sidebar-icon" />
            <span>{I18NextService.i18n.t("home")}</span>
          </button>
          <button
            className={`left-sidebar-item border-0 w-100 text-start ${currentView === "popular" ? "active" : ""}`}
            onClick={() => handleClick("popular")}
            style="text-align: left;"
          >
            <Icon icon="flame" classes="left-sidebar-icon" />
            <span>{I18NextService.i18n.t("popular")}</span>
          </button>
          <button
            className={`left-sidebar-item border-0 w-100 text-start ${currentView === "explore" ? "active" : ""}`}
            onClick={() => handleClick("explore")}
            style="text-align: left;"
          >
            <Icon icon="compass" classes="left-sidebar-icon" />
            <span>{I18NextService.i18n.t("explore")}</span>
          </button>
        </section>

        <hr className="left-sidebar-divider" />

        {/* Create section */}
        <section className="left-sidebar-section mb-1">
          <div className="left-sidebar-section-label">
            {I18NextService.i18n.t("create")}
          </div>
          {person ? (
            <>
              <button
                className={`left-sidebar-item border-0 w-100 text-start ${currentView === "create_post" ? "active" : ""}`}
                onClick={() => handleClick("create_post")}
                style="text-align: left;"
              >
                <Icon icon="edit" classes="left-sidebar-icon" />
                <span>{I18NextService.i18n.t("create_post")}</span>
              </button>
              {canCreate && (
                <button
                  className={`left-sidebar-item border-0 w-100 text-start ${currentView === "create_community" ? "active" : ""}`}
                  onClick={() => handleClick("create_community")}
                  style="text-align: left;"
                >
                  <Icon icon="users" classes="left-sidebar-icon" />
                  <span>{I18NextService.i18n.t("create_community")}</span>
                </button>
              )}
            </>
          ) : (
            <>
              <button
                className="left-sidebar-item border-0 w-100 text-start"
                onClick={() => toast(I18NextService.i18n.t("please_login_create_content"), "warning")}
                style="text-align: left;"
              >
                <Icon icon="edit" classes="left-sidebar-icon" />
                <span>{I18NextService.i18n.t("create_post")}</span>
              </button>
              <button
                className="left-sidebar-item border-0 w-100 text-start"
                onClick={() => toast(I18NextService.i18n.t("please_login_create_content"), "warning")}
                style="text-align: left;"
              >
                <Icon icon="users" classes="left-sidebar-icon" />
                <span>{I18NextService.i18n.t("create_community")}</span>
              </button>
            </>
          )}
        </section>
      </nav>
    );
  }
}
