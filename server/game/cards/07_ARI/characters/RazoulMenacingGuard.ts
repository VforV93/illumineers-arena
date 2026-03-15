import AbilityHelper from '../../../AbilityHelper';
import { CharacterCard } from '../../../core/card/CharacterCard';
import { CardType, WildcardRelativePlayer, ZoneName } from '../../../core/Constants';

import type { ICharacterAbilityRegistar } from '../../../core/card/propertyMixins/CharacterProperties';

// rules_text: MY ORDERS COME FROM JAFAR When you play this character, if you have a character named Jafar in play, you may banish chosen item.
// flavor_text: Mere trinkets won't get you any closer to Jafar.

export default class RazoulMenacingGuard extends CharacterCard {
    protected override getImplementationId () {
        return {
            id: '189_ARI',
            internalName: 'razoul_menacing guard',
        };
    }

    public override setupCardAbilities (registrar: ICharacterAbilityRegistar<this>) {
        registrar.addWhenPlayedAbility({
            title: '[MY ORDERS COME FROM JAFAR] When you play this character, if you have a character named Jafar in play, you may banish chosen item.',
            immediateEffect: AbilityHelper.immediateEffects.conditional((context) => ({
                condition: () => context.player.hasCardInPlayWithTitle('Jafar', CardType.Character),
                onTrue: AbilityHelper.immediateEffects.selectCard({
                    canChooseNoCards: true,
                    cardTypeFilter: CardType.Item,
                    controller: WildcardRelativePlayer.Any,
                    zoneFilter: ZoneName.Item,
                    immediateEffect: AbilityHelper.immediateEffects.defeat()
                }),
                onFalse: AbilityHelper.immediateEffects.noAction()
            }))
        });
    }
}
