import { Component, InfernoNode, linkEvent } from "inferno";
import { T } from "inferno-i18next-dess";
import {
  ApproveRegistrationApplication,
  RegistrationApplicationView,
} from "lemmy-js-client";
import { mdToHtml } from "../../markdown";
import { I18NextService } from "../../services";
import { PersonListing } from "../person/person-listing";
import { Spinner } from "./icon";
import { MarkdownTextArea } from "./markdown-textarea";
import { MomentTime } from "./moment-time";

interface RegistrationApplicationProps {
  application: RegistrationApplicationView;
  onApproveApplication(form: ApproveRegistrationApplication): void;
}

interface RegistrationApplicationState {
  denyReason?: string;
  denyExpanded: boolean;
  approveLoading: boolean;
  denyLoading: boolean;
}

export class RegistrationApplication extends Component<
  RegistrationApplicationProps,
  RegistrationApplicationState
> {
  state: RegistrationApplicationState = {
    denyReason: this.props.application.registration_application.deny_reason,
    denyExpanded: false,
    approveLoading: false,
    denyLoading: false,
  };

  constructor(props: any, context: any) {
    super(props, context);
    this.handleDenyReasonChange = this.handleDenyReasonChange.bind(this);
  }
  componentWillReceiveProps(
    nextProps: Readonly<
      { children?: InfernoNode } & RegistrationApplicationProps
    >,
  ): void {
    if (this.props !== nextProps) {
      this.setState({
        denyExpanded: false,
        approveLoading: false,
        denyLoading: false,
      });
    }
  }

  parseAsiasta(answer: string): {
    registrationId: string | null;
    proofUrl: string | null;
    freeText: string | null;
  } {
    // Parse the structured answer composed by signup.tsx
    // Format:
    //   **AsiaSTA Registration ID:** <id>
    //   **Proof:** ![proof](<url>)
    //
    //   <optional free text>
    const idMatch = answer.match(/\*\*AsiaSTA Registration ID:\*\*\s*(.+)/);
    const proofMatch = answer.match(/\*\*Proof:\*\*\s*!\[proof\]\(([^)]+)\)/);
    // Free text starts after the structured block (two newlines after proof line, or after ID line)
    const freeTextMatch = answer.match(
      /(?:\*\*Proof:\*\*[^\n]*|(?:\*\*AsiaSTA Registration ID:\*\*[^\n]*))\n\n([\s\S]+)/,
    );
    return {
      registrationId: idMatch ? idMatch[1].trim() : null,
      proofUrl: proofMatch ? proofMatch[1].trim() : null,
      freeText: freeTextMatch ? freeTextMatch[1].trim() : null,
    };
  }

  render() {
    const a = this.props.application;
    const ra = this.props.application.registration_application;
    const accepted = a.creator_local_user.accepted_application;

    console.log("[RegistrationApplication] ra.answer raw:", JSON.stringify(ra.answer));
    const asiasta = ra.answer ? this.parseAsiasta(ra.answer) : null;
    console.log("[RegistrationApplication] parsed asiasta:", JSON.stringify(asiasta));
    const isAsiasta = asiasta && asiasta.registrationId !== null;
    const isImageUrl = (url: string) =>
      /\.(jpe?g|png|gif|webp|bmp|svg)(\?.*)?$/i.test(url) ||
      /\/pictrs\/image\//i.test(url);

    const statusBadge = accepted ? (
      <span className="badge bg-success-subtle text-success border border-success-subtle px-2 py-1">
        ✓ {I18NextService.i18n.t("approved")}
      </span>
    ) : ra.admin_id ? (
      <span className="badge bg-danger-subtle text-danger border border-danger-subtle px-2 py-1">
        ✕ {I18NextService.i18n.t("denied")}
      </span>
    ) : (
      <span className="badge bg-warning-subtle text-warning border border-warning-subtle px-2 py-1">
        ⏳ {I18NextService.i18n.t("pending")}
      </span>
    );

    return (
      <div className="registration-application">
        {/* Header row: applicant + status badge */}
        <div className="d-flex align-items-center justify-content-between gap-2 mb-2">
          <div className="d-flex align-items-center gap-2">
            <PersonListing person={a.creator} />
            <span className="text-muted small poppins-extralight">·</span>
            <span className="text-muted small poppins-extralight">
              <MomentTime showAgo published={ra.published} />
            </span>
          </div>
          <div className="flex-shrink-0">{statusBadge}</div>
        </div>

        <hr className="my-2 opacity-10" />

        {/* Application content */}
        {isAsiasta ? (
          <div className="d-flex flex-column gap-2">
            <div className="d-flex align-items-baseline gap-2">
              <span className="text-muted small poppins-extralight">{I18NextService.i18n.t("registration_id")}</span>
              <span className="fw-semibold small">{asiasta.registrationId}</span>
            </div>

            {asiasta.proofUrl && (
              <div>
                <div className="text-muted small mb-1 poppins-extralight">{I18NextService.i18n.t("registration_proof")}</div>
                {isImageUrl(asiasta.proofUrl) ? (
                  <a
                    href={asiasta.proofUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="d-inline-block"
                  >
                    <img
                      src={asiasta.proofUrl}
                      alt="Registration proof"
                      className="rounded-2 border"
                      style="max-width: 280px; max-height: 180px; object-fit: contain;"
                    />
                  </a>
                ) : (
                  <a
                    href={asiasta.proofUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="btn btn-sm btn-outline-secondary"
                  >
                    {I18NextService.i18n.t("view_proof")}
                  </a>
                )}
              </div>
            )}

            {asiasta.freeText && (
              <div>
                <div className="text-muted small mb-1 poppins-extralight">{I18NextService.i18n.t("answer")}</div>
                <div
                  className="md-div small"
                  dangerouslySetInnerHTML={mdToHtml(asiasta.freeText, () =>
                    this.forceUpdate(),
                  )}
                />
              </div>
            )}
          </div>
        ) : (
          <div>
            <div className="text-muted small mb-1 poppins-extralight">{I18NextService.i18n.t("answer")}</div>
            <div
              className="md-div small"
              dangerouslySetInnerHTML={mdToHtml(ra.answer, () =>
                this.forceUpdate(),
              )}
            />
          </div>
        )}

        {a.creator_local_user.email && (
          <div className="mt-2">
            <span className="text-muted small poppins-extralight">{I18NextService.i18n.t("email")}: </span>
            <a href={`mailto:${a.creator_local_user.email}`} className="small text-break">
              {a.creator_local_user.email}
            </a>
          </div>
        )}

        {a.admin && (
          <div className="mt-2 text-muted small poppins-extralight">
            {accepted ? (
              <T i18nKey="approved_by">
                #
                <PersonListing person={a.admin} />
              </T>
            ) : (
              <div>
                <T i18nKey="denied_by">
                  #
                  <PersonListing person={a.admin} />
                </T>
                {ra.deny_reason && (
                  <div className="mt-1">
                    <span className="fw-semibold">{I18NextService.i18n.t("deny_reason")}:</span>{" "}
                    <div
                      className="md-div d-inline-flex"
                      dangerouslySetInnerHTML={mdToHtml(ra.deny_reason, () =>
                        this.forceUpdate(),
                      )}
                    />
                  </div>
                )}
              </div>
            )}
          </div>
        )}

        {this.state.denyExpanded && (
          <div className="mt-2">
            <label className="form-label small fw-semibold mb-1">
              {I18NextService.i18n.t("enter_reason_for_denial")}
            </label>
            <MarkdownTextArea
              initialContent={this.state.denyReason}
              onContentChange={this.handleDenyReasonChange}
              hideNavigationWarnings
              allLanguages={[]}
              siteLanguages={[]}
            />
          </div>
        )}

        <div className="d-flex gap-2 mt-3">
          {(!ra.admin_id || (ra.admin_id && !accepted)) && (
            <button
              className="btn btn-success btn-sm"
              onClick={linkEvent(this, this.handleApprove)}
              aria-label={I18NextService.i18n.t("approve")}
            >
              {this.state.approveLoading ? (
                <Spinner />
              ) : (
                I18NextService.i18n.t("approve")
              )}
            </button>
          )}
          {(!ra.admin_id || (ra.admin_id && accepted)) && (
            <button
              className="btn btn-outline-danger btn-sm"
              onClick={linkEvent(this, this.handleDeny)}
              aria-label={I18NextService.i18n.t("deny")}
            >
              {this.state.denyLoading ? (
                <Spinner />
              ) : (
                I18NextService.i18n.t("deny")
              )}
            </button>
          )}
        </div>
      </div>
    );
  }

  handleApprove(i: RegistrationApplication) {
    i.setState({ denyExpanded: false, approveLoading: true });
    i.props.onApproveApplication({
      id: i.props.application.registration_application.id,
      approve: true,
    });
  }

  handleDeny(i: RegistrationApplication) {
    if (i.state.denyExpanded) {
      i.setState({ denyExpanded: false, denyLoading: true });
      i.props.onApproveApplication({
        id: i.props.application.registration_application.id,
        approve: false,
        deny_reason: i.state.denyReason,
      });
    } else {
      i.setState({ denyExpanded: true });
    }
  }

  handleDenyReasonChange(val: string) {
    this.setState({ denyReason: val });
  }
}
