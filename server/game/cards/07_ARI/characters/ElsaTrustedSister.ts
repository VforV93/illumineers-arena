import AbilityHelper from '../../../AbilityHelper';
import { CharacterCard } from '../../../core/card/CharacterCard';
import { CardType, GainLoreType } from '../../../core/Constants';
import type { ICharacterAbilityRegistar } from '../../../core/card/propertyMixins/CharacterProperties';

// rules_text: WHAT DO WE DO NOW? Whenever this character quests, if you have a character named Anna in play, gain 1 lore.
// flavor_text: Fear is what can't be trusted.

export default class ElsaTrustedSister extends CharacterCard {
    protected override getImplementationId () {
        return {
            id: '55_ARI',
            internalName: 'elsa_trusted sister',
        };
    }

    public override setupCardAbilities (registrar: ICharacterAbilityRegistar<this>) {
        registrar.addWhenQuestTriggeredAbility({
            title: '[WHAT DO WE DO NOW?] Whenever this character quests, if you have a character named Anna in play, gain 1 lore.',
            immediateEffect: AbilityHelper.immediateEffects.conditional((context) => ({
                condition: () => context.player.hasCardInPlayWithTitle('Anna', CardType.Character),
                onTrue: AbilityHelper.immediateEffects.gainLore({
                    loreAmount: 1,
                    type: GainLoreType.Other
                }),
                onFalse: AbilityHelper.immediateEffects.noAction()
            }))
        });
    }
}
