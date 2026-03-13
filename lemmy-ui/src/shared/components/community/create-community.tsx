import { setIsoData } from "@utils/app";
import { Component } from "inferno";
import {
  CreateCommunity as CreateCommunityI,
  GetSiteResponse,
} from "lemmy-js-client";
import { HttpService, I18NextService, UserService } from "../../services";
import { HtmlTags } from "../common/html-tags";
import { CommunityForm } from "./community-form";
import { simpleScrollMixin } from "../mixins/scroll-mixin";
import { RouteComponentProps } from "inferno-router/dist/Route";
import { toast } from "../../toast";

interface CreateCommunityState {
  siteRes: GetSiteResponse;
  loading: boolean;
}

@simpleScrollMixin
export class CreateCommunity extends Component<
  RouteComponentProps<Record<string, never>>,
  CreateCommunityState
> {
  private isoData = setIsoData(this.context);
  state: CreateCommunityState = {
    siteRes: this.isoData.site_res,
    loading: false,
  };
  constructor(props: any, context: any) {
    super(props, context);
    this.handleCommunityCreate = this.handleCommunityCreate.bind(this);
  }

  get documentTitle(): string {
    return `${I18NextService.i18n.t("create_community")} - ${
      this.state.siteRes.site_view.site.name
    }`;
  }

  render() {
    return (
      <div className="create-community container-lg">
        <HtmlTags
          title={this.documentTitle}
          path={this.context.router.route.match.url}
        />
        <div className="row">
          <div className="col-12 col-lg-9 mb-4">
            <h1 className="h4 mb-4 mt-2 fw-bold poppins-bold">
              {I18NextService.i18n.t("create_community")}
            </h1>
            <CommunityForm
              onUpsertCommunity={this.handleCommunityCreate}
              allLanguages={this.state.siteRes.all_languages}
              siteLanguages={this.state.siteRes.discussion_languages}
              communityLanguages={this.state.siteRes.discussion_languages}
              loading={this.state.loading}
            />
          </div>
        </div>
      </div>
    );
  }

  async handleCommunityCreate(form: CreateCommunityI) {
    console.log("[CreateCommunity] Submitting form:", JSON.stringify(form, null, 2));
    this.setState({ loading: true });

    const res = await HttpService.client.createCommunity(form);

    console.log("[CreateCommunity] API response state:", res.state);
    if (res.state === "success") {
      console.log("[CreateCommunity] Success! Community:", res.data.community_view.community);
      const myUser = UserService.Instance.myUserInfo!;
      UserService.Instance.myUserInfo?.moderates.push({
        community: res.data.community_view.community,
        moderator: myUser.local_user_view.person,
      });
      const name = res.data.community_view.community.name;
      this.props.history.replace(`/c/${name}`);
    } else if (res.state === "failed") {
      console.error("[CreateCommunity] Failed! Error:", res.err);
      console.error("[CreateCommunity] Error name:", res.err.name);
      console.error("[CreateCommunity] Error message:", (res.err as any).message);
      toast(I18NextService.i18n.t(res.err.name), "danger");
      this.setState({ loading: false });
    } else {
      console.warn("[CreateCommunity] Unexpected response state:", res.state, res);
      this.setState({ loading: false });
    }
  }
}
