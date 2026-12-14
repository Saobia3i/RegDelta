import { useEffect, useState } from "react";
import { hasToken } from "../../../api";
import { regulatoryApi } from "../api";
import { useRegulatory } from "../state/RegulatoryProvider";
import type { ClientProfile } from "../types";

export function useProfile(tenantId: string) {
  const { state, dispatch } = useRegulatory();
  const [notice, setNotice] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!tenantId || !hasToken()) return;
    let active = true;
    regulatoryApi
      .getProfile(tenantId)
      .then((profile) => {
        if (!active) return;
        const patch: Partial<ClientProfile> = {};
        if (profile.industry) patch.industry = profile.industry;
        if (profile.policy_tone) patch.policy_tone = profile.policy_tone;
        if (profile.jurisdiction) patch.jurisdiction = profile.jurisdiction;
        if (profile.preferred_language) patch.preferred_language = profile.preferred_language;
        if (Object.keys(patch).length) dispatch({ type: "profile", profile: patch });
      })
      .catch(() => {
        // Profile defaults are optional; keep the built-in defaults on failure.
      });
    return () => {
      active = false;
    };
  }, [tenantId, dispatch]);

  function setField(field: keyof ClientProfile, value: string) {
    dispatch({ type: "profile", profile: { [field]: value } });
    setNotice(null);
  }

  async function save() {
    if (!tenantId) return;
    setSaving(true);
    setNotice(null);
    try {
      await regulatoryApi.saveProfile(tenantId, state.profile);
      setNotice("Profile defaults saved for workspace.");
    } catch (error) {
      setNotice(error instanceof Error ? error.message : "Could not save profile.");
    } finally {
      setSaving(false);
    }
  }

  return { profile: state.profile, setField, save, saving, notice };
}
