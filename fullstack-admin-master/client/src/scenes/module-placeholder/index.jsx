import React from "react";
import ModulePlaceholder from "components/ModulePlaceholder";
import PageView from "components/PageView";

const ModulePlaceholderPage = ({
  title,
  subtitle,
  status = "A_VENIR",
  plannedFeatures = [],
  dataAvailable = false,
}) => {
  return (
    <PageView
      title={title}
      subtitle={subtitle}
    >
      <ModulePlaceholder
        title={title}
        description="Ce module est en preparation. La structure d'ecran, la navigation et la protection de route sont deja en place pour accueillir la logique metier plus tard."
        status={status}
        plannedFeatures={plannedFeatures}
        dataAvailable={dataAvailable}
      />
    </PageView>
  );
};

export default ModulePlaceholderPage;
