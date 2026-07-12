import AbilityHelper from '../../../AbilityHelper';
import { CharacterCard } from '../../../core/card/CharacterCard';
import type { ICharacterAbilityRegistar } from '../../../core/card/propertyMixins/CharacterProperties';

// rules_text: <Ward> (Opponents can't choose this character except to challenge.) \Fair is Fair\ Whenever this character is challenged, chosen opponent chooses and discards a card.

export default class DrBushrootEvilBotanist extends CharacterCard {
    protected override getImplementationId () {
        return {
            id: '92_ATV',
            internalName: 'dr. bushroot_evil botanist',
        };
    }

    public override setupCardAbilities (registrar: ICharacterAbilityRegistar<this>) {
        registrar.addTriggeredAbility({
            title: '[Fair is Fair] Whenever this character is challenged, chosen opponent chooses and discards a card.',
            when: {
                onAttackDeclared: (event, context) => event.attack.targets.includes(context.source),
            },
            immediateEffect: AbilityHelper.immediateEffects.discardCardsFromOwnHand((context) => ({
                target: context.player.opponent,
                amount: 1,
            })),
        });
    }
}
