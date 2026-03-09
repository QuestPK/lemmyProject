import { canCreateCommunity } from "@utils/roles";
import { Component } from "inferno";
import { NavLink } from "inferno-router";
import { GetSiteResponse } from "lemmy-js-client";
import { I18NextService, UserService } from "../../services";
import { Icon } from "../common/icon";

interface HomeLeftSidebarProps {
  siteRes: GetSiteResponse;
  currentLocation: string;
}

export class HomeLeftSidebar extends Component<HomeLeftSidebarProps, Record<string, never>> {
  render() {
    const { siteRes, currentLocation } = this.props;
    const person = UserService.Instance.myUserInfo?.local_user_view.person;
    const canCreate = canCreateCommunity(siteRes);

    return (
      <nav className="home-left-sidebar d-flex flex-column">
        {/* Main navigation */}
        <section className="left-sidebar-section mb-1">
          <NavLink
            to="/"
            exact
            className="left-sidebar-item"
            activeClassName="active"
          >
            <Icon icon="house" classes="left-sidebar-icon" />
            <span>Home</span>
          </NavLink>
          <NavLink
            to="/?dataType=Post&sort=TopDay&listingType=All"
            className="left-sidebar-item"
            activeClassName="active"
            isActive={() => false}
          >
            <Icon icon="flame" classes="left-sidebar-icon" />
            <span>Popular</span>
          </NavLink>
          <NavLink
            to="/communities"
            className="left-sidebar-item"
            activeClassName="active"
          >
            <Icon icon="compass" classes="left-sidebar-icon" />
            <span>Explore</span>
          </NavLink>
        </section>

        <hr className="left-sidebar-divider" />

        {/* Create section */}
        <section className="left-sidebar-section mb-1">
          <div className="left-sidebar-section-label">
            {I18NextService.i18n.t("create")}
          </div>
          {person ? (
            <>
              <NavLink
                to={{
                  pathname: "/create_post",
                  search: "",
                  hash: "",
                  key: "",
                  state: { prevPath: currentLocation },
                }}
                className="left-sidebar-item"
                activeClassName="active"
              >
                <Icon icon="edit" classes="left-sidebar-icon" />
                <span>{I18NextService.i18n.t("create_post")}</span>
              </NavLink>
              {canCreate && (
                <NavLink
                  to="/create_community"
                  className="left-sidebar-item"
                  activeClassName="active"
                >
                  <Icon icon="users" classes="left-sidebar-icon" />
                  <span>{I18NextService.i18n.t("create_community")}</span>
                </NavLink>
              )}
            </>
          ) : (
            <NavLink
              to="/login"
              className="left-sidebar-item"
              activeClassName="active"
            >
              <Icon icon="edit" classes="left-sidebar-icon" />
              <span>{I18NextService.i18n.t("create_post")}</span>
            </NavLink>
          )}
        </section>
      </nav>
    );
  }
}
