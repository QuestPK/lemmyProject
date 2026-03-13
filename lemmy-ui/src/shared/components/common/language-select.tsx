import { randomStr } from "@utils/helpers";
import classNames from "classnames";
import { Component, createRef } from "inferno";
import { Language } from "lemmy-js-client";
import { I18NextService } from "../../services";
import { Icon } from "./icon";

// The 5 supported languages matched by ISO code (reliable, not by name string)
const SITE_LANGUAGES = [
  { code: "en", nativeScript: "English", i18nKey: "language_english" },
  { code: "ko", nativeScript: "한국어", i18nKey: "language_korean" },
  { code: "ja", nativeScript: "日本語", i18nKey: "language_japanese" },
  { code: "zh", nativeScript: "中文", i18nKey: "language_mandarin" },
  { code: "id", nativeScript: "Bahasa Indonesia", i18nKey: "language_indonesian" },
] as const;

interface LanguageSelectProps {
  allLanguages: Language[];
  siteLanguages: number[];
  selectedLanguageIds?: number[];
  multiple?: boolean;
  onChange(val: number[]): any;
  showAll?: boolean;
  showSite?: boolean;
  iconVersion?: boolean;
  disabled?: boolean;
  showLanguageWarning?: boolean;
}

interface LanguageSelectState {
  open: boolean;
}

export class LanguageSelect extends Component<
  LanguageSelectProps,
  LanguageSelectState
> {
  private id = `language-select-${randomStr()}`;
  private dropdownRef = createRef<HTMLDivElement>();

  state: LanguageSelectState = { open: false };

  constructor(props: any, context: any) {
    super(props, context);
    this.handleOutsideClick = this.handleOutsideClick.bind(this);
  }

  componentDidMount() {
    document.addEventListener("mousedown", this.handleOutsideClick);
  }

  componentWillUnmount() {
    document.removeEventListener("mousedown", this.handleOutsideClick);
  }

  handleOutsideClick(e: MouseEvent) {
    if (
      this.dropdownRef.current &&
      !this.dropdownRef.current.contains(e.target as Node)
    ) {
      this.setState({ open: false });
    }
  }

  /** Returns the 5 supported languages from allLanguages, matched by ISO code */
  get filteredLangs(): Language[] {
    const { allLanguages } = this.props;
    const result: Language[] = [];
    for (const def of SITE_LANGUAGES) {
      const found = allLanguages.find(l => l.code === def.code);
      if (found) result.push(found);
    }
    return result;
  }

  /** Get translated label for a language: "한국어 · Korean" */
  getLangLabel(lang: Language): string {
    const def = SITE_LANGUAGES.find(d => d.code === lang.code);
    if (!def) return lang.name;
    const translatedName = I18NextService.i18n.t(def.i18nKey);
    const nativeScript = def.nativeScript;
    // Show: nativeScript · translatedName (or just nativeScript if same)
    if (nativeScript === translatedName) return nativeScript;
    return `${nativeScript} · ${translatedName}`;
  }

  /** Short label for display in button trigger (native script only) */
  getShortLabel(lang: Language): string {
    const def = SITE_LANGUAGES.find(d => d.code === lang.code);
    return def ? def.nativeScript : lang.name;
  }

  get selectedLangs(): Language[] {
    const ids = this.props.selectedLanguageIds ?? [];
    return this.filteredLangs.filter(l => ids.includes(l.id));
  }

  get triggerLabel(): string {
    const sel = this.selectedLangs;
    if (sel.length === 0) {
      return I18NextService.i18n.t("language_select_placeholder");
    }
    if (this.props.multiple) {
      return sel.map(l => this.getShortLabel(l)).join(", ");
    }
    return this.getLangLabel(sel[0]);
  }

  handleToggleLanguage(langId: number) {
    const current = this.props.selectedLanguageIds ?? [];
    const lang = this.filteredLangs.find(l => l.id === langId);
    console.log(`[LanguageSelect] Toggling language: id=${langId}, code=${lang?.code}, name=${lang?.name}, multiple=${this.props.multiple}, current=`, current);
    if (this.props.multiple) {
      const next = current.includes(langId)
        ? current.filter(id => id !== langId)
        : [...current, langId];
      console.log("[LanguageSelect] New selection (multiple):", next);
      this.props.onChange(next);
    } else {
      // Single select — selecting again deselects
      const next = current.includes(langId) ? [] : [langId];
      console.log("[LanguageSelect] New selection (single):", next);
      this.props.onChange(next);
      this.setState({ open: false });
    }
  }

  handleDeselectAll() {
    this.props.onChange([]);
  }

  toggleOpen() {
    if (!this.props.disabled) {
      this.setState(s => ({ open: !s.open }));
    }
  }

  renderDropdown() {
    const langs = this.filteredLangs;
    const selectedIds = this.props.selectedLanguageIds ?? [];

    return (
      <div
        className="lang-select-dropdown"
        role="listbox"
        aria-multiselectable={this.props.multiple}
      >
        {langs.map(lang => {
          const isSelected = selectedIds.includes(lang.id);
          const label = this.getLangLabel(lang);
          return (
            <label
              key={lang.id}
              className={classNames("lang-select-option", {
                selected: isSelected,
              })}
              role="option"
              aria-selected={isSelected}
            >
              <input
                type={this.props.multiple ? "checkbox" : "radio"}
                name={this.id}
                value={lang.id}
                checked={isSelected}
                disabled={this.props.disabled}
                onChange={() => this.handleToggleLanguage(lang.id)}
              />
              <span className="lang-select-label">{label}</span>
            </label>
          );
        })}
        {this.props.multiple && (
          <button
            className="lang-select-clear btn btn-sm btn-link text-muted"
            onClick={() => this.handleDeselectAll()}
            title={I18NextService.i18n.t("remove")}
          >
            <Icon icon="x" classes="icon-inline me-1" />
            {I18NextService.i18n.t("remove")}
          </button>
        )}
      </div>
    );
  }

  render() {
    const { iconVersion, multiple, showLanguageWarning } = this.props;
    const { open } = this.state;

    if (iconVersion) {
      // Compact globe button for markdown toolbar
      return (
        <div
          className="lang-select-wrapper lang-select-icon-version"
          ref={this.dropdownRef}
        >
          <button
            type="button"
            className={classNames("btn btn-sm btn-outline-secondary lang-select-btn", {
              active: open,
            })}
            onClick={() => this.toggleOpen()}
            disabled={this.props.disabled}
            aria-haspopup="listbox"
            aria-expanded={open}
            title={I18NextService.i18n.t("language_select_placeholder")}
          >
            <Icon icon="globe" classes="icon-inline" />
          </button>
          {open && this.renderDropdown()}
        </div>
      );
    }

    return (
      <div className="language-select mb-3 row">
        <label
          className={classNames(
            "col-form-label fw-semibold",
            `col-sm-${multiple ? 3 : 2}`,
          )}
          htmlFor={this.id}
        >
          <Icon icon="globe" classes="icon-inline me-1 text-muted" />
          {I18NextService.i18n.t(multiple ? "language_plural" : "language")}
        </label>
        {/* {multiple && showLanguageWarning && (
          <div
            id="lang-warning"
            className="alert small alert-warning"
            role="alert"
          >
            <Icon icon="alert-triangle" classes="icon-inline me-2" />
            {I18NextService.i18n.t("undetermined_language_warning")}
          </div>
        )} */}
        <div className={classNames(`col-sm-${multiple ? 9 : 10}`)}>
          <div
            className="lang-select-wrapper"
            ref={this.dropdownRef}
            id={this.id}
          >
            <button
              type="button"
              className={classNames("btn btn-outline-secondary lang-select-btn", {
                active: open,
              })}
              onClick={() => this.toggleOpen()}
              disabled={this.props.disabled}
              aria-haspopup="listbox"
              aria-expanded={open}
            >
              <Icon icon="globe" classes="icon-inline me-1 text-muted" />
              <span className="lang-select-trigger-label">{this.triggerLabel}</span>
              <Icon icon="arrow-down" classes="icon-inline ms-1 text-muted" />
            </button>
            {open && this.renderDropdown()}
          </div>
        </div>
      </div>
    );
  }
}
