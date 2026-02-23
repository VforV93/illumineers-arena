import AbilityHelper from '../../../AbilityHelper';
import { CharacterCard } from '../../../core/card/CharacterCard';
import { CardType, GainLoreType, RelativePlayer, TargetMode, ZoneName } from '../../../core/Constants';

import type { ICharacterAbilityRegistar } from '../../../core/card/propertyMixins/CharacterProperties';
import * as Helpers from '../../../core/utils/Helpers';

// rules_text: SEEKING INSPIRATION Whenever this character quests, you may choose and discard any number of item cards to gain 1 lore for each item card discarded this way.
export default class GeppettoSkilledCraftsman extends CharacterCard {
    protected override getImplementationId() {
        return {
            id: '174_JAF',
            internalName: 'geppetto_skilled craftsman',
        };
    }

    public override setupCardAbilities(registrar: ICharacterAbilityRegistar<this>) {
        registrar.addWhenQuestTriggeredAbility({
            title: '[SEEKING INSPIRATION] Whenever this character quests, you may choose and discard any number of item cards to gain 1 lore for each item card discarded this way.',
            optional: true,
            targetResolver: {
                mode: TargetMode.Unlimited,
                canChooseNoCards: true,
                cardTypeFilter: CardType.Item,
                zoneFilter: ZoneName.Hand,
                controller: RelativePlayer.Self,
                cardCondition: (card) => card.isItem(),
                immediateEffect: AbilityHelper.immediateEffects.discardSpecificCard(),
            },
            ifYouDo: (ifYouDoContext) => {
                const discarded = Helpers.asArray(ifYouDoContext.target).length;
                return {
                    title: 'Gain 1 lore for each item discarded.',
                    thenCondition: () => discarded > 0,
                    immediateEffect: AbilityHelper.immediateEffects.gainLore({
                        loreAmount: discarded,
                        type: GainLoreType.Other,
                    }),
                };
            },
        });
    }
}
