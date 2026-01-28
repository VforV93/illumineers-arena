import AbilityHelper from '../../../AbilityHelper';
import { CharacterCard } from '../../../core/card/CharacterCard';
import { CardType, GainLoreType, RelativePlayer, ZoneName } from '../../../core/Constants';

import type { ICharacterAbilityRegistar } from '../../../core/card/propertyMixins/CharacterProperties';

export default class WitchesOfMorvaOrdduOrwenAndOrgoch extends CharacterCard {
    protected override getImplementationId() {
        return {
            id: '57_WSP',
            internalName: 'witches of morva_orddu, orwen, and orgoch'
        };
    }

    public override setupCardAbilities(registrar: ICharacterAbilityRegistar<this>) {
        registrar.addWhenPlayedAbility({
            title: '[QUITE A BARGAIN] When you play this character, you may return another chosen character of yours to your hand. If you do, gain 1 lore.',
            optional: true,
            targetResolver: {
                canChooseNoCards: true,
                cardTypeFilter: CardType.Character,
                controller: RelativePlayer.Self,
                zoneFilter: ZoneName.Character,
                cardCondition: (card, context) => card.uuid !== context.source.uuid,
                immediateEffect: AbilityHelper.immediateEffects.returnToHand()
            },
            ifYouDo: (ifYouDoContext) => ({
                title: 'Gain 1 lore.',
                thenCondition: () => ifYouDoContext.target.length > 0,  // ifYouDoContext.events?.some((event) => event.isResolvedOrReplacementResolved) ?? false,
                immediateEffect: AbilityHelper.immediateEffects.gainLore({ loreAmount: 1, type: GainLoreType.Other })
            })
        });
    }
}
