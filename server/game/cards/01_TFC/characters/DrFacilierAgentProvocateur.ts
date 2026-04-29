import AbilityHelper from '../../../AbilityHelper';
import { CharacterCard } from '../../../core/card/CharacterCard';
import type { ICharacterAbilityRegistar } from '../../../core/card/propertyMixins/CharacterProperties';
import { DefeatSourceType } from '../../../IDamageOrDefeatSource';

// rules_text: Shift 5 (You may pay 5 to play this on top of one of your characters named Dr. Facilier.) INTO THE SHADOWS Whenever one of your other characters is banished in a challenge, you may return that card to your hand.

export default class DrFacilierAgentProvocateur extends CharacterCard {
    protected override getImplementationId () {
        return {
            id: '37_TFC',
            internalName: 'dr. facilier_agent provocateur',
        };
    }

    public override setupCardAbilities(registrar: ICharacterAbilityRegistar<this>) {
        registrar.addTriggeredAbility({
            title: '[INTO THE SHADOWS] Whenever one of your other characters is banished in a challenge, you may return that card to your hand.',
            optional: true,
            when: {
                onCardBanished: (event, context) =>
                    event.card !== context.source &&
                    event.card.isCharacter() &&
                    event.card.controller === context.source.controller &&
                    event.defeatSource?.type === DefeatSourceType.Attack
            },
            immediateEffect: AbilityHelper.immediateEffects.returnToHand((context) => ({
                target: context.event.card
            }))
        });
    }
}
