import polyline from "@mapbox/polyline";

// Caminos de OpenStreetMap (ODbL), calculados con Valhalla en modo peatonal.
const catalog = {
  tigra: {
    offlinePackageId: "f657d34a-f88a-4ba9-9abd-d19a41dcedbe",
    km: 6.16,
    seconds: 6174.821,
    shape:
      "wg_bZzgedeDiJbCwD}BkGuDuKiP_EoT|EuLkMiGqAWuIkB~@yQeAyc@uD}LqKlAcDvF{F~@iGwFwCqKoFyHkLiFgMuBsGcIwEaN}ByJ}BcRwAgVVsKvEoEfGyJpBmN~@mJkCuFuGaL{DgMbBkHbD_Ld@uO|B}Eq@eK}DiFuGoCgGMwEtBmJ{CiEqG{DcPyAmNcDoNiEwHuGwFcDeK?uM~@iSzFeTe@cRcD{AwAaEd@qEeBnAaHJgG{A{HuDaJeK{H_JuIwHmFzC}DX{HgBiGJgGuDwAhFeBmAcF|EgGzAiEtDqB~IiCkFiI_AoFMqM?oHgDoFkHmHeT|@oPe@gOjC}EnUkHzFJrXaN}@mCzH_J`JgBhE~@nFbCxJcC|DoGtEaCnDqGrMkFnHiHnBoCtVY`DkJhEwQu@{JxBgPpN{LnEkFsSmI{AaLuE_SpBoXiB}VfJwUrG}[hHs_@MeXeS{]yGcb@gQuXoO|BwP}EiN~CmFxNcNuEeKpNmWlBuVn@_K}BaOlAeNtSer@nIsMdC{FoAe@{GwD{KqImD{AaOd@qKkGsKmFcKVyMiC{K{BsHt@yOsAkK}@gQ}DcIcBaNOkLjAcLcAsGgDkI}FsHuK{HkAuFmGmGbBkGU{JsA{GnCuD`D}FkBqLaCkIdAqOqD{GsG}G}JeDiDsJcLaLyOiO}PgBgP^iIvAoJpNYhSiRwBkHmGvGeMiMoRyLyIjAqMzH{F|K_AtKfAGwBiUcFwOuGqCiLe@cIeFeDcB_N}EoJjAiLcGkH\\iOt@sLkAgUxCsHjFdFlAbFhCcH\\}YsA}WjCuGqBam@ir@cZeRtIiPeRiYqg@x_@vNgBwNoPyUsNuDmTaHgBaJpBiBkKwKmSe`@zBwKdFmLzOaMr@kEIwNoEmJcH_F]aFvG{I~J{HF_D",
    maneuvers: [
      "Camine hacia el norte.",
      "Gire a la derecha hacia Sendero Bosque Nublado.",
      "Gire a la izquierda.",
      "Gire a la izquierda hacia La Esperanza.",
      "Siga por la izquierda.",
      "Siga por la izquierda en dirección a La Mina.",
      "Su destino está a la izquierda.",
    ],
  },
  unah: {
    offlinePackageId: "365da22b-a8a2-48ac-8581-458a8619b598",
    km: 0.627,
    seconds: 446.941,
    shape:
      "kyqzYhlbgeD??iDbWa@fDwLt@eLfKgB[eFy@{FoAuQkI}@[}IcDy@vAaBz@uALiCe@cAkAi@{AGwA_FqEwKuDqCaA}@c@m@WyCqAe\\qNqFoEwAkAgCsFg@gAIYYcAW}@o@_DWyBQgG?EVqH~CcNb@cBhBoHLa@bBuGr@kC`DyM^yAr@qCJa@XeAZw@~@yC^kAXy@{DiA",
    maneuvers: [
      "Camine hacia el oeste por la calzada.",
      "Gire a la derecha hacia Calle Rina Turcios Raudales.",
      "Gire a la izquierda.",
      "Gire a la derecha.",
      "Gire a la izquierda hacia la calzada.",
      "Ha llegado a su destino.",
    ],
  },
  acatenango: {
    offlinePackageId: "58e3fa46-e370-4e15-bc7c-69ea83503b72",
    km: 10.342,
    seconds: 12781.818,
    shape:
      "_{ivZ~dgilDcDi@qh@gF_d@cBuQk@eM^sj@bFiJh@mNq@aT{BkaA_Qwz@{RkKuCuiAid@}pAs`@{dA_YwYyHoH}CoM}G_fAgq@ed@_\\g_@iX_[{TlMyNjk@_ZbD]uAy@egCi|Dkb@mp@}`@wf@QY?[f@y@\\qB?yBAaItGKzITbUFpLeBtOwEpEeFhCqGfBmFVwFj@yE~Q_v@fDyLtF}ThAiFQyGmC}Ye@{G^uElAeDvCoCpEeArGEhT\\~CAr@S`@]bByB~MeVfKyPvMoPtJwI`H}GxFiIbRob@hAiCvHeNlDeIhHgIbRsKnNkHpLgJzJ{MrLyUja@or@bBuCjZvf@|LlOzO~C|MiBhq@yYtWRvqAp]bShApB`EaHtF{]bSaCtFbHdCrRzD|MjEdJtE~KfIrKtF~EzDvHpBzG~CvIfI`HnDpNpE~RpOzIfL~D|OdCrO`CbUhEpNpCjEdEdCnPdExECzDuA|FkIjDaBjCjA|_@z_@nPtK|q@lHdi@zf@tYhHlBXzAYX_Be@qAiQum@JoD`GgHfNkLvDWpKfEd@dCUlOrMn^hWtChZnRx\\k@f[jIhYxQrXaIzAyVyD_z@rAcTdOmSdRaFbFtA`IjK~Wv~@iAbS~}@bpAwIrs@yPx]fBzXiLbv@h@pEvF_@ph@eZ`HmUrf@oTlSytAqCwiAoEmdAthAfeBxw@|bBjz@xmCbT`bAv`@tDps@pd@rYxZsd@bSKlK|g@n^zg@jIpCjHiMxT}AbQft@cRlx@nXyj@jeAr@bMtJdg@f\\wKlFvEfArq@kHhs@hXd^dO{_@f[mSrLcNfNuHrYmHhY_BjJjG}Bfb@JxYhKxVrL`KtJcM~JaJxRo\\dD?|@lPnFvLpMvMlPlDtPg@",
    maneuvers: [
      "Camine hacia el norte por RN-10.",
      "Gire a la derecha.",
      "Gire a la izquierda.",
      "Gire a la derecha hacia RN-10.",
      "Manténgase a la derecha para permanecer en RN-10.",
      "Gire a la izquierda para permanecer en RN-10.",
      "Gire a la derecha.",
      "Ha llegado a su destino.",
    ],
  },
  bejuco: {
    offlinePackageId: "3c21e9e1-2a4d-49da-99bb-c88a3e5832c5",
    km: 2.162,
    seconds: 2864.525,
    shape:
      "kg|~\\j~{ldDpKdR`SgNv]s[|OmFhIlHpArM~Tzf@`GtGlDbPlPaFvGd\\`z@z^~RtDzVwLgKpd@pJbY{@lKdC~EeClMvDvK{BvIlGlX~Q`K_IbU|KdX\\bWvGxSnClThIvLfBjIjH?xCtDlF^bEvDzBaAtH`D`HaCxCjEdC|GfGhCbO|MfKzB^nDqCfNvFfH}EpPhOtVkRpNzHvOaMbOvVpK}FzJzCvJwVxr@eNvMwYda@fAxXcFbQ|AvNjGt`@",
    maneuvers: [
      "Camine hacia el suroeste por Carretera de Yaruca/RV-200.",
      "Gire a la izquierda.",
      "Gire a la derecha.",
      "Ha llegado a su destino.",
    ],
  },
  celaque: {
    offlinePackageId: "0ef102e7-698b-4663-874d-99a15552dd6a",
    km: 4.858,
    seconds: 7420.348,
    shape:
      "aqbwZ~njbhDr^zn@tK`i@t]vLxVbWnc@hQlUyTxFdBbEt]xh@tTx`@}ChWjGbp@SbEaJdM_EpKzApIzIn@\\fE~BzAtJzArGlA`DpO`c@jOjOfJ`XaCvSl@fG?vVsCcANrK~@vKlMs@`AzFp@rNyArB{V|OoBbUeFkF}RxDbBrIcNjBpA~KwLhBBfHbZfFbB}EhDnHzLkGyCxb@oU`S{ZlQyE]miAuk@yOnXmGdq@_VxPmOlb@c@jKcGnHx@tPqCxCI|BgI`L_HzR`FxFlZnMtHnd@sWpd@|V`q@wJjQhFtKvLfK~JdJx_@nMtc@j`@v[bG~\\bn@fZ`Mnj@hq@diBxx@r_@rdAnc@~G~OsBpTjMzMxXrObMjHhGdBtTyPxRpMvKlUvWfVy@xK~B`l@|[lQ{]xOqCbP`AxDzEfEcDbQhB|GqDfUuAzLD|KaGbPZ`P\\`T}MlR_MxPkBtSkSdVqK",
    maneuvers: [
      "Camine hacia el suroeste.",
      "Gire a la izquierda.",
      "Ha llegado a su destino.",
    ],
  },
  picacho: {
    offlinePackageId: "73a61f94-57e3-4d49-9951-e75a32f05fcc",
    km: 0.406,
    seconds: 364.282,
    shape: "}_z|Yly~heDdAqDzCgE|AtI|Zd]pQlQdKtAfIi@lOiP|e@|ThB|DRzF_EpJiGhQ",
    maneuvers: [
      "Camine hacia el este.",
      "Gire a la derecha.",
      "Gire a la derecha.",
      "Ha llegado a su destino.",
    ],
  },
};

export const localTrails = Object.fromEntries(
  Object.entries(catalog).map(([id, { shape, ...route }]) => [
    id,
    {
      ...route,
      coordinates: polyline.decode(shape, 6).map(([lat, lon]) => [lon, lat]),
    },
  ]),
);
