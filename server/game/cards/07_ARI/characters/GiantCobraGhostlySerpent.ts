import AbilityHelper from '../../../AbilityHelper';
import { CharacterCard } from '../../../core/card/CharacterCard';
import { GainLoreType, RelativePlayer, TargetMode, ZoneName } from '../../../core/Constants';


import type { ICharacterAbilityRegistar } from '../../../core/card/propertyMixins/CharacterProperties';

export default class GiantCobraGhostlySerpent extends CharacterCard {
    protected override getImplementationId () {
        return {
            id: '57_ARI',
            internalName: 'giant cobra_ghostly serpent',
        };
    }

    public override setupCardAbilities(registrar: ICharacterAbilityRegistar<this>) {
        registrar.addWhenPlayedAbility({
            title: '[MYSTERIOUS ADVANTAGE] When you play this character, you may choose and discard a card to gain 2 lore.',
            // optional: true,
            // immediateEffect: AbilityHelper.immediateEffects.discardCardsFromOwnHand(
            //     (context) => ({ target: context.player, amount: 1, optional: true })
            // ),
            targetResolver: {
                canChooseNoCards: true,
                mode: TargetMode.Exactly,
                numCards: 1,
                controller: RelativePlayer.Self,
                zoneFilter: ZoneName.Hand,
                immediateEffect: AbilityHelper.immediateEffects.discardSpecificCard()
            },
            ifYouDo: {
                title: 'Gain 2 lore',
                immediateEffect: AbilityHelper.immediateEffects.gainLore({ loreAmount: 2, type: GainLoreType.Other })
            }
        });
    }
}