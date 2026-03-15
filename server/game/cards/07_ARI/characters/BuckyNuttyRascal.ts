import AbilityHelper from '../../../AbilityHelper';
import { CharacterCard } from '../../../core/card/CharacterCard';
import type { ICharacterAbilityRegistar } from '../../../core/card/propertyMixins/CharacterProperties';
import { DefeatSourceType } from '../../../IDamageOrDefeatSource';

// rules_text: POP! When this character is banished in a challenge, you may draw a card.
// flavor_text: Oh, hang on. I love this bit! He pops the balloon and all those acorns go flying out. Gets me every time. —Kronk

export default class BuckyNuttyRascal extends CharacterCard {
    protected override getImplementationId () {
        return {
            id: '60_ARI',
            internalName: 'bucky_nutty rascal',
        };
    }

    public override setupCardAbilities (registrar: ICharacterAbilityRegistar<this>) {
        registrar.addTriggeredAbility({
            title: '[POP!] When this character is banished in a challenge, you may draw a card.',
            optional: true,
            when: {
                onCardBanished: (event, context) =>
                    event.card === context.source &&
                    event.defeatSource?.type === DefeatSourceType.Attack
            },
            immediateEffect: AbilityHelper.immediateEffects.draw({ amount: 1 })
        });
    }
}
