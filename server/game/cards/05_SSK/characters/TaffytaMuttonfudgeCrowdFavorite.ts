// rules_text: SHOWSTOPPER When you play this character, if you have a location in play, each opponent loses 1 lore.

import AbilityHelper from '../../../AbilityHelper';
import { CharacterCard } from '../../../core/card/CharacterCard';
import { GainLoreType } from '../../../core/Constants';

import type { ICharacterAbilityRegistar } from '../../../core/card/propertyMixins/CharacterProperties';

export default class TaffytaMuttonfudgeCrowdFavorite extends CharacterCard {
    protected override getImplementationId() {
        return {
            id: '114_SSK',
            internalName: 'taffyta muttonfudge_crowd favorite',
        };
    }

    public override setupCardAbilities(registrar: ICharacterAbilityRegistar<this>) {
        registrar.addWhenPlayedAbility({
            title: '[SHOWSTOPPER] When you play this character, if you have a location in play, each opponent loses 1 lore.',
            immediateEffect: AbilityHelper.immediateEffects.conditional((context) => ({
                condition: () => context.player.getPlayLocations().length > 0,
                onTrue: AbilityHelper.immediateEffects.gainLore({
                    type: GainLoreType.Other,
                    loreAmount: -1,
                    target: context.player.opponent
                }),
                onFalse: AbilityHelper.immediateEffects.noAction()
            }))
        });
    }
}
