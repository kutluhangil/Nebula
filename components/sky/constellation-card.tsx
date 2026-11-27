"use client";

import { Sparkles } from "lucide-react";
import { CONSTELLATIONS, pickForDay, type Constellation } from "@/lib/sky-data";
import { useNow } from "@/hooks/use-now";
import { SkyCard } from "@/components/sky/sky-card";
import { useLocale } from "@/lib/i18n";

const CONSTELLATION_NAME_TR: Record<string, string> = {
  Orion: "Avcı (Orion)",
  "Canis Major": "Büyük Köpek (Canis Major)",
  Gemini: "İkizler (Gemini)",
  Carina: "Karina (Carina)",
  "Ursa Major": "Büyük Ayı (Ursa Major)",
  Leo: "Aslan (Leo)",
  Hydra: "Suyılanı (Hydra)",
  Virgo: "Başak (Virgo)",
  Centaurus: "Erboğa (Centaurus)",
  Crux: "Güneyhaçı (Crux)",
  "Boötes": "Çoban (Boötes)",
  Scorpius: "Akrep (Scorpius)",
  Lyra: "Çalgı (Lyra)",
  Aquila: "Kartal (Aquila)",
  Sagittarius: "Yay (Sagittarius)",
  Cygnus: "Kuğu (Cygnus)",
  Andromeda: "Andromeda",
  Cassiopeia: "Kraliçe (Cassiopeia)",
  Perseus: "Kahraman (Perseus)",
  Taurus: "Boğa (Taurus)",
};

const MONTH_TR: Record<string, string> = {
  January: "Ocak",
  February: "Şubat",
  March: "Mart",
  April: "Nisan",
  May: "Mayıs",
  June: "Haziran",
  July: "Temmuz",
  August: "Ağustos",
  September: "Eylül",
  October: "Ekim",
  November: "Kasım",
  December: "Aralık",
};

const HEMISPHERE_TR: Record<Constellation["hemisphere"], string> = {
  northern: "Kuzey",
  southern: "Güney",
  equatorial: "Ekvatoral",
};

const NOTABLE_TR: Record<string, string> = {
  "Orion Nebula (M42)": "Orion Bulutsusu (M42)",
  "Messier 41 (open cluster)": "Messier 41 (açık yıldız kümesi)",
  "Messier 35 (open cluster)": "Messier 35 (açık yıldız kümesi)",
  "Carina Nebula (NGC 3372)": "Karina Bulutsusu (NGC 3372)",
  "Pinwheel Galaxy (M101)": "Fırıldak Gökadası (M101)",
  "Leo Triplet (M65, M66, NGC 3628)": "Aslan Üçlüsü (M65, M66, NGC 3628)",
  "Southern Pinwheel Galaxy (M83)": "Güney Fırıldak Gökadası (M83)",
  "Sombrero Galaxy (M104)": "Sombrero Gökadası (M104)",
  "Omega Centauri (NGC 5139)": "Omega Centauri (NGC 5139)",
  "Jewel Box cluster (NGC 4755)": "Mücevher Kutusu Kümesi (NGC 4755)",
  "NGC 5466 (globular cluster)": "NGC 5466 (küresel yıldız kümesi)",
  "Ptolemy Cluster (M7)": "Batlamyus Kümesi (M7)",
  "Ring Nebula (M57)": "Halka Bulutsusu (M57)",
  "Barnard's E (dark nebula)": "Barnard'ın E'si (karanlık bulutsu)",
  "Lagoon Nebula (M8)": "Lagün Bulutsusu (M8)",
  "North America Nebula (NGC 7000)": "Kuzey Amerika Bulutsusu (NGC 7000)",
  "Andromeda Galaxy (M31)": "Andromeda Gökadası (M31)",
  "Cassiopeia A (supernova remnant)": "Cassiopeia A (süpernova kalıntısı)",
  "Double Cluster (NGC 869 and NGC 884)": "Çift Küme (NGC 869 ve NGC 884)",
  "Crab Nebula (M1)": "Yengeç Bulutsusu (M1)",
};

export function ConstellationCard() {
  const { locale, t } = useLocale();
  const now = useNow();
  const constellation =
    now === null ? null : pickForDay(CONSTELLATIONS, new Date(now));
  const numberLocale = locale === "tr" ? "tr-TR" : "en-US";

  return (
    <SkyCard
      title={
        locale === "tr"
          ? t.sky.cardTitles.constellation
          : "Constellation of the Day"
      }
      icon={Sparkles}
      kind="curated"
      source={
        locale === "tr"
          ? "IAU takımyıldız sınırları (Delporte, 1930)"
          : constellation?.source ?? CONSTELLATIONS[0].source
      }
    >
      {constellation === null ? (
        <div className="h-52 skeleton rounded-[var(--r-md)]" aria-busy="true" />
      ) : (
        <div className="flex flex-col gap-6">
          <div>
            <div className="display-3 text-[var(--text)]">
              {locale === "tr"
                ? CONSTELLATION_NAME_TR[constellation.name] ?? constellation.name
                : constellation.name}
            </div>
            <div className="text-[var(--text-dim)] text-sm mt-1 italic">
              {constellation.genitive} · {constellation.abbreviation}
            </div>
          </div>

          <dl className="grid grid-cols-2 gap-3">
            <Cell
              label={locale === "tr" ? "En parlak yıldız" : "Brightest star"}
              value={
                locale === "tr"
                  ? `${constellation.brightestStar} (${constellation.brightestStarMagnitude.toFixed(2)} kadir)`
                  : `${constellation.brightestStar} (mag ${constellation.brightestStarMagnitude.toFixed(2)})`
              }
            />
            <Cell
              label={locale === "tr" ? "Alan" : "Area"}
              value={
                locale === "tr"
                  ? `${constellation.areaSquareDegrees.toLocaleString(numberLocale)} derece²`
                  : `${constellation.areaSquareDegrees.toLocaleString(numberLocale)} sq°`
              }
            />
            <Cell
              label={locale === "tr" ? "En iyi göründüğü ay" : "Best seen"}
              value={
                locale === "tr"
                  ? MONTH_TR[constellation.bestViewedMonth] ??
                    constellation.bestViewedMonth
                  : constellation.bestViewedMonth
              }
            />
            <Cell
              label={locale === "tr" ? "Gökyüzü" : "Sky"}
              value={
                locale === "tr"
                  ? HEMISPHERE_TR[constellation.hemisphere]
                  : constellation.hemisphere
              }
              capitalize
            />
            <Cell
              label={locale === "tr" ? "Öne çıkan cisim" : "Notable object"}
              value={
                locale === "tr"
                  ? NOTABLE_TR[constellation.notableObject] ??
                    constellation.notableObject
                  : constellation.notableObject
              }
              className="col-span-2"
            />
          </dl>
        </div>
      )}
    </SkyCard>
  );
}

/**
 * `capitalize` is opt-in per cell. Applying it to the whole grid turned units
 * and sentence fragments into title case — "494.18 Sq°", "mag" as "Mag" — so
 * only the values that are genuinely lowercase prose ask for it.
 */
function Cell({
  label,
  value,
  capitalize = false,
  className = "",
}: {
  label: string;
  value: string;
  capitalize?: boolean;
  className?: string;
}) {
  return (
    <div className={`inset-well px-3.5 py-3 ${className}`}>
      <dt className="eyebrow">{label}</dt>
      <dd
        className={`text-[var(--text)] text-sm mt-1.5 ${
          capitalize ? "capitalize" : ""
        }`}
      >
        {value}
      </dd>
    </div>
  );
}
