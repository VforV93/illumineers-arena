import AbilityHelper from '../../../AbilityHelper';
import { CharacterCard } from '../../../core/card/CharacterCard';
import { AbilityType } from '../../../core/Constants';
import type { ICharacterAbilityRegistar } from '../../../core/card/propertyMixins/CharacterProperties';
import { DefeatSourceType } from '../../../IDamageOrDefeatSource';

// rules_text: QUICK ESCAPE When this character is banished in a challenge, return this card to your hand. OMINOUS PAIR Your characters named Jetsam gain "When this character is banished in a challenge, return this card to your hand."
// flavor_text: Now the crown <and> the trident are mine! —Ursula

export default class FlotsamUrsulaSBaby extends CharacterCard {
    protected override getImplementationId () {
        return {
            id: '43_URS',
            internalName: 'flotsam_ursula\'s "baby"',
        };
    }

    public override setupCardAbilities(registrar: ICharacterAbilityRegistar<this>) {
        registrar.addTriggeredAbility({
            title: '[QUICK ESCAPE] When this character is banished in a challenge, return this card to your hand.',
            when: {
                onCardBanished: (event, context) =>
                    event.card === context.source && event.defeatSource?.type === DefeatSourceType.Attack
            },
            immediateEffect: AbilityHelper.immediateEffects.returnToHand()
        });

        registrar.addConstantAbility({
            title: '[OMINOUS PAIR] Your characters named Jetsam gain "When this character is banished in a challenge, return this card to your hand."',
            matchTarget: (card, context) =>
                card.isCharacter() &&
                card.controller === context.source.controller &&
                card.hasName('Jetsam'),
            ongoingEffect: AbilityHelper.ongoingEffects.gainAbility({
                title: 'When this character is banished in a challenge, return this card to your hand.',
                type: AbilityType.Triggered,
                when: {
                    onCardBanished: (event, abilityContext) =>
                        event.card === abilityContext.source &&
                        event.defeatSource?.type === DefeatSourceType.Attack,
                },
                immediateEffect: AbilityHelper.immediateEffects.returnToHand(),
            }),
        });
    }
}
