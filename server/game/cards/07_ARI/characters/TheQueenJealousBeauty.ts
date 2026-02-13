import AbilityHelper from '../../../AbilityHelper';
import { CharacterCard } from '../../../core/card/CharacterCard';
import { GainLoreType, RelativePlayer, Subtype, TargetMode, ZoneName } from '../../../core/Constants';

import type { ICharacterAbilityRegistar } from '../../../core/card/propertyMixins/CharacterProperties';


export default class TheQueenJealousBeauty extends CharacterCard {
    protected override getImplementationId () {
        return {
            id: '74_ARI',
            internalName: 'the queen_jealous beauty',
        };
    }

    public override setupCardAbilities(registrar: ICharacterAbilityRegistar<this>) {
        registrar.addActionAbility({
            title: '[NO ORDINARY APPLE] <EXERT> — Choose 3 cards from chosen opponent\'s discard and put them on the bottom of their deck to gain 3 lore. If any Princess cards were moved this way, gain 4 lore instead.',
            cost: AbilityHelper.costs.exhaustSelf(),
            targetResolver: {
                mode: TargetMode.Exactly,
                numCards: 3,
                zoneFilter: ZoneName.Discard,
                controller: RelativePlayer.Opponent,
                immediateEffect: AbilityHelper.immediateEffects.moveToBottomOfDeck()
            },
            ifYouDo: (thenContext) => ({
                title: 'Gain lore equal to the number of Princess cards moved this way.',
                immediateEffect: AbilityHelper.immediateEffects.gainLore({
                    loreAmount: thenContext.target.some((c) => c.hasSomeSubtype(Subtype.Princess)) ? 4 : 3,
                    type: GainLoreType.Other
                })
            })
        });
    }
}
