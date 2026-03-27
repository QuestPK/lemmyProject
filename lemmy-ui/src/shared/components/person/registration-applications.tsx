import { editRegistrationApplication, setIsoData } from "@utils/app";
import { randomStr, resourcesSettled } from "@utils/helpers";
import { scrollMixin } from "../mixins/scroll-mixin";
import { RouteDataResponse } from "@utils/types";
import classNames from "classnames";
import { Component, linkEvent } from "inferno";
import {
  ApproveRegistrationApplication,
  CommunityView,
  GetSiteResponse,
  HideCommunity,
  LemmyHttp,
  ListCommunitiesResponse,
  ListRegistrationApplicationsResponse,
  PurgeCommunity,
  RegistrationApplicationView,
} from "lemmy-js-client";
import { fetchLimit } from "../../config";
import { InitialFetchRequest } from "../../interfaces";
import { FirstLoadService, I18NextService, UserService } from "../../services";
import {
  EMPTY_REQUEST,
  HttpService,
  LOADING_REQUEST,
  RequestState,
  wrapClient,
} from "../../services/HttpService";
import { HtmlTags } from "../common/html-tags";
import { Spinner } from "../common/icon";
import { Paginator } from "../common/paginator";
import { RegistrationApplication } from "../common/registration-application";
import { UnreadCounterService } from "../../services";
import { getHttpBaseInternal } from "../../utils/env";
import { RouteComponentProps } from "inferno-router/dist/Route";
import { IRoutePropsWithFetch } from "../../routes";
import { isBrowser } from "@utils/browser";
import ConfirmationModal from "../common/modal/confirmation-modal";
import { CommunityLink } from "../community/community-link";

enum RegistrationState {
  Unread,
  All,
  Approved,
  Denied,
  CommunityApplications,
}

type RegistrationApplicationsData = RouteDataResponse<{
  listRegistrationApplicationsResponse: ListRegistrationApplicationsResponse;
}>;

interface RegistrationApplicationsState {
  appsRes: RequestState<ListRegistrationApplicationsResponse>;
  communitiesRes: RequestState<ListCommunitiesResponse>;
  siteRes: GetSiteResponse;
  registrationState: RegistrationState;
  page: number;
  purgeCommunityId?: number;
  isIsomorphic: boolean;
}

type RegistrationApplicationsRouteProps = RouteComponentProps<
  Record<string, never>
> &
  Record<string, never>;
export type RegistrationApplicationsFetchConfig = IRoutePropsWithFetch<
  RegistrationApplicationsData,
  Record<string, never>,
  Record<string, never>
>;

@scrollMixin
export class RegistrationApplications extends Component<
  RegistrationApplicationsRouteProps,
  RegistrationApplicationsState
> {
  private isoData = setIsoData<RegistrationApplicationsData>(this.context);
  private radioId = randomStr();
  state: RegistrationApplicationsState = {
    appsRes: EMPTY_REQUEST,
    communitiesRes: EMPTY_REQUEST,
    siteRes: this.isoData.site_res,
    registrationState: RegistrationState.Unread,
    page: 1,
    purgeCommunityId: undefined,
    isIsomorphic: false,
  };

  loadingSettled() {
    return resourcesSettled([this.state.appsRes, this.state.communitiesRes]);
  }

  constructor(props: any, context: any) {
    super(props, context);

    this.handlePageChange = this.handlePageChange.bind(this);
    this.handleApproveApplication = this.handleApproveApplication.bind(this);
    this.handleApproveCommunity = this.handleApproveCommunity.bind(this);
    this.openDenyCommunityModal = this.openDenyCommunityModal.bind(this);
    this.closeDenyCommunityModal = this.closeDenyCommunityModal.bind(this);
    this.handleDenyCommunity = this.handleDenyCommunity.bind(this);

    // Only fetch the data if coming from another route
    if (FirstLoadService.isFirstLoad) {
      this.state = {
        ...this.state,
        appsRes: this.isoData.routeData.listRegistrationApplicationsResponse,
        isIsomorphic: true,
      };
    }
  }

  async componentWillMount() {
    if (!this.state.isIsomorphic && isBrowser()) {
      await this.refetch();
    }
  }

  get documentTitle(): string {
    const mui = UserService.Instance.myUserInfo;
    return mui
      ? `@${mui.local_user_view.person.name} ${I18NextService.i18n.t(
          "registration_applications",
        )} - ${this.state.siteRes.site_view.site.name}`
      : "";
  }

  renderApps() {
    const appsState = this.state.appsRes.state;
    const communitiesState = this.state.communitiesRes.state;
    const apps =
      appsState === "success" &&
      this.state.appsRes.data.registration_applications;
    const communities =
      communitiesState === "success" && this.state.communitiesRes.data.communities;

    return (
      <div className="row">
        <div className="col-12">
          <HtmlTags
            title={this.documentTitle}
            path={this.context.router.route.match.url}
          />
          <div className="d-flex align-items-center justify-content-between mb-4">
            <h1 className="h4 mb-0 poppins-bold">
              {I18NextService.i18n.t("registration_applications")}
            </h1>
            {apps && (
              <span className="badge bg-secondary fs-6">
                {apps.length}
              </span>
            )}
          </div>
          {this.selects()}
          {this.state.registrationState === RegistrationState.CommunityApplications ? (
            communities ? (
              <>
                {this.communityApplicationList(communities)}
                <Paginator
                  page={this.state.page}
                  onChange={this.handlePageChange}
                  nextDisabled={fetchLimit > communities.length}
                />
              </>
            ) : (
              communitiesState === "loading" && (
                <div className="text-center py-5">
                  <Spinner large />
                </div>
              )
            )
          ) : apps ? (
            <>
              {this.applicationList(apps)}
              <Paginator
                page={this.state.page}
                onChange={this.handlePageChange}
                nextDisabled={fetchLimit > apps.length}
              />
            </>
          ) : (
            appsState === "loading" && (
              <div className="text-center py-5">
                <Spinner large />
              </div>
            )
          )}

          <ConfirmationModal
            show={!!this.state.purgeCommunityId}
            onYes={() => this.handleDenyCommunity()}
            onNo={this.closeDenyCommunityModal}
            message={I18NextService.i18n.t("community_deny_irreversible")}
            loadingMessage={I18NextService.i18n.t("deleting")}
          />
        </div>
      </div>
    );
  }

  render() {
    return (
      <div className="registration-applications container-lg">
        {this.renderApps()}
      </div>
    );
  }

  RegistrationStateRadios() {
    const radioId = this.radioId;

    return (
      <div className="btn-group btn-group-toggle flex-wrap mb-2" role="group">
        <input
          id={`${radioId}-unread`}
          type="radio"
          className="btn-check"
          value={RegistrationState.Unread}
          checked={this.state.registrationState === RegistrationState.Unread}
          onChange={linkEvent(this, this.handleRegistrationStateChange)}
        />
        <label
          htmlFor={`${radioId}-unread`}
          className={classNames("btn btn-outline-secondary pointer", {
            active: this.state.registrationState === RegistrationState.Unread,
          })}
        >
          {I18NextService.i18n.t("unread")}
        </label>

        <input
          id={`${radioId}-all`}
          type="radio"
          className="btn-check"
          value={RegistrationState.All}
          checked={this.state.registrationState === RegistrationState.All}
          onChange={linkEvent(this, this.handleRegistrationStateChange)}
        />
        <label
          htmlFor={`${radioId}-all`}
          className={classNames("btn btn-outline-secondary pointer", {
            active: this.state.registrationState === RegistrationState.All,
          })}
        >
          {I18NextService.i18n.t("all")}
        </label>

        <input
          id={`${radioId}-approved`}
          type="radio"
          className="btn-check"
          value={RegistrationState.Approved}
          checked={this.state.registrationState === RegistrationState.Approved}
          onChange={linkEvent(this, this.handleRegistrationStateChange)}
        />
        <label
          htmlFor={`${radioId}-approved`}
          className={classNames("btn btn-outline-secondary pointer", {
            active: this.state.registrationState === RegistrationState.Approved,
          })}
        >
          {I18NextService.i18n.t("approved")}
        </label>

        <input
          id={`${radioId}-denied`}
          type="radio"
          className="btn-check"
          value={RegistrationState.Denied}
          checked={this.state.registrationState === RegistrationState.Denied}
          onChange={linkEvent(this, this.handleRegistrationStateChange)}
        />
        <label
          htmlFor={`${radioId}-denied`}
          className={classNames("btn btn-outline-secondary pointer", {
            active: this.state.registrationState === RegistrationState.Denied,
          })}
        >
          {I18NextService.i18n.t("denied")}
        </label>

        <input
          id={`${radioId}-communities`}
          type="radio"
          className="btn-check"
          value={RegistrationState.CommunityApplications}
          checked={
            this.state.registrationState ===
            RegistrationState.CommunityApplications
          }
          onChange={linkEvent(this, this.handleRegistrationStateChange)}
        />
        <label
          htmlFor={`${radioId}-communities`}
          className={classNames("btn btn-outline-secondary pointer ms-sm-2 mt-2 mt-sm-0", {
            active:
              this.state.registrationState ===
              RegistrationState.CommunityApplications,
          })}
        >
          {I18NextService.i18n.t("community_applications")}
        </label>
      </div>
    );
  }

  selects() {
    return (
      <div className="mb-4">
        {this.RegistrationStateRadios()}
      </div>
    );
  }

  applicationList(apps: RegistrationApplicationView[]) {
    if (this.state.registrationState === RegistrationState.Approved) {
      apps = apps.filter(ra => ra.creator_local_user.accepted_application);
    } else if (this.state.registrationState === RegistrationState.Denied) {
      apps = apps.filter(
        ra =>
          ra.registration_application.admin_id &&
          !ra.creator_local_user.accepted_application,
      );
    }
    if (apps.length === 0) {
      return (
        <div className="text-center py-5 text-muted">
          <div className="fs-1 mb-2">📭</div>
          <div>{I18NextService.i18n.t("no_results")}</div>
        </div>
      );
    }
    return (
      <div className="row row-cols-1 row-cols-md-2 g-3">
        {apps.map(ra => (
          <div key={ra.registration_application.id} className="col">
            <div
              className={classNames("card border-0 shadow-sm h-100", {
                "border-start border-success border-3":
                  ra.creator_local_user.accepted_application,
                "border-start border-danger border-3":
                  ra.registration_application.admin_id &&
                  !ra.creator_local_user.accepted_application,
              })}
            >
              <div className="card-body p-3">
                <RegistrationApplication
                  application={ra}
                  onApproveApplication={this.handleApproveApplication}
                />
              </div>
            </div>
          </div>
        ))}
      </div>
    );
  }

  communityApplicationList(communities: CommunityView[]) {
    const hiddenCommunities = communities.filter(cv => cv.community.hidden);

    if (hiddenCommunities.length === 0) {
      return (
        <div className="text-center py-5 text-muted">
          <div className="fs-1 mb-2">📭</div>
          <div>{I18NextService.i18n.t("no_results")}</div>
        </div>
      );
    }

    return (
      <div className="row row-cols-1 row-cols-md-2 g-3">
        {hiddenCommunities.map(cv => (
          <div key={cv.community.id} className="col">
            <div className="card border-0 shadow-sm h-100 border-start border-warning border-3">
              <div className="card-body p-3">
                <div className="d-flex justify-content-between align-items-start gap-2">
                  <div>
                    <div className="fw-semibold mb-1">
                      <CommunityLink community={cv.community} />
                    </div>
                    <div className="text-muted small mb-2">
                      {I18NextService.i18n.t("community_id_label")}: {cv.community.id}
                    </div>
                    {cv.community.description && (
                      <div className="small text-muted">
                        {cv.community.description}
                      </div>
                    )}
                  </div>
                  <span className="badge bg-warning text-dark">
                    {I18NextService.i18n.t("pending")}
                  </span>
                </div>
                <div className="d-flex gap-2 mt-3">
                  <button
                    className="btn btn-sm btn-success"
                    onClick={() =>
                      this.handleApproveCommunity({
                        community_id: cv.community.id,
                        hidden: false,
                      })
                    }
                  >
                    {I18NextService.i18n.t("approve")}
                  </button>
                  <button
                    className="btn btn-sm btn-danger"
                    onClick={() => this.openDenyCommunityModal(cv.community.id)}
                  >
                    {I18NextService.i18n.t("deny")}
                  </button>
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>
    );
  }

  handleRegistrationStateChange(i: RegistrationApplications, event: any) {
    i.setState({ registrationState: Number(event.target.value), page: 1 });
    i.refetch();
  }

  handlePageChange(page: number) {
    this.setState({ page });
    this.refetch();
  }

  static async fetchInitialData({
    headers,
  }: InitialFetchRequest): Promise<RegistrationApplicationsData> {
    const client = wrapClient(
      new LemmyHttp(getHttpBaseInternal(), { headers }),
    );
    return {
      listRegistrationApplicationsResponse: headers["Authorization"]
        ? await client.listRegistrationApplications({
            unread_only: true,
            page: 1,
            limit: fetchLimit,
          })
        : EMPTY_REQUEST,
    };
  }

  refetchToken?: symbol;
  async refetch() {
    const token = (this.refetchToken = Symbol());

    if (this.state.registrationState === RegistrationState.CommunityApplications) {
      this.setState({
        communitiesRes: LOADING_REQUEST,
      });
      const communitiesRes = await HttpService.client.listCommunities({
        page: this.state.page,
        limit: fetchLimit,
      });
      if (token === this.refetchToken) {
        this.setState({ communitiesRes });
      }
      return;
    }

    const unread_only =
      this.state.registrationState === RegistrationState.Unread;

    this.setState({
      appsRes: LOADING_REQUEST,
    });
    const appsRes = await HttpService.client.listRegistrationApplications({
      unread_only: unread_only,
      page: this.state.page,
      limit: fetchLimit,
    });
    if (token === this.refetchToken) {
      this.setState({ appsRes });
    }
  }

  async handleApproveApplication(form: ApproveRegistrationApplication) {
    const approveRes =
      await HttpService.client.approveRegistrationApplication(form);
    this.setState(s => {
      if (s.appsRes.state === "success" && approveRes.state === "success") {
        s.appsRes.data.registration_applications = editRegistrationApplication(
          approveRes.data.registration_application,
          s.appsRes.data.registration_applications,
        );
        if (this.state.registrationState === RegistrationState.Unread) {
          this.refetch();
          UnreadCounterService.Instance.updateApplications();
        }
      }
      return s;
    });
  }

  async handleApproveCommunity(form: HideCommunity) {
    const hideRes = await HttpService.client.hideCommunity(form);
    if (hideRes.state === "success") {
      this.refetch();
    }
  }

  openDenyCommunityModal(communityId: number) {
    this.setState({ purgeCommunityId: communityId });
  }

  closeDenyCommunityModal() {
    this.setState({ purgeCommunityId: undefined });
  }

  async handleDenyCommunity() {
    const communityId = this.state.purgeCommunityId;
    if (!communityId) {
      return;
    }

    const purgeForm: PurgeCommunity = {
      community_id: communityId,
      reason: I18NextService.i18n.t("community_application_denied_reason"),
    };
    const purgeRes = await HttpService.client.purgeCommunity(purgeForm);
    if (purgeRes.state === "success") {
      this.closeDenyCommunityModal();
      this.refetch();
    }
  }
}




