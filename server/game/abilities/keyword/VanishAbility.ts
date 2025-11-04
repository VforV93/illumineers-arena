import TriggeredAbility from '../../core/ability/TriggeredAbility';
import type { Card } from '../../core/card/Card';
import { KeywordName, SubStepCheck } from '../../core/Constants';
import * as Contract from '../../core/utils/Contract';
import type Game from '../../core/Game';
import type { ITriggeredAbilityBaseProps, ITriggeredAbilityProps } from '../../Interfaces';
import type { AbilityContext } from '../../core/ability/AbilityContext';
import AbilityHelper from '../../AbilityHelper';

export type IResolvedVanishProperties = Omit<ITriggeredAbilityBaseProps, 'canBeTriggeredBy'>;

export class VanishAbility extends TriggeredAbility {
    public readonly keyword: KeywordName = KeywordName.Vanish;
    private readonly vanishProperties: IResolvedVanishProperties;


    public constructor(game: Game, card: Card, properties: Omit<ITriggeredAbilityBaseProps, 'canBeTriggeredBy'>) {
        Contract.assertTrue(card.isCharacter());

        const { title, zoneFilter } = properties;

        const fullProps: ITriggeredAbilityProps<Card> = {
            ...properties,
            title: 'Vanish: ' + title,
            optional: false,
            zoneFilter: zoneFilter,
            when: {
                onCardTarget: (event, context) =>
                    event.source.isCard() &&
                    event.source.isAction() &&
                    event.source.owner === context.source.owner.opponent &&
                    event.targetingPlayer === context.source.owner.opponent &&
                    // Only trigger when targeting was done through player selection system (not programmatically)
                    event.context.ability?.targetResolvers?.length > 0 &&
                    event.card === context.source
            },
            immediateEffect: AbilityHelper.immediateEffects.defeat()
        };

        super(game, card, fullProps);

        this.vanishProperties = fullProps;
    }

    public override hasAnyLegalEffects(context, includeSubSteps = SubStepCheck.None) {
        return context.source.isInPlay();
    }

    public override displayMessage(context: AbilityContext): void {
        return super.displayMessage(context, `vanish of "${this.vanishProperties.title}" triggered`);
    }
}