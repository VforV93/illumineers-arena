import AbilityHelper from '../../../AbilityHelper';
import { CharacterCard } from '../../../core/card/CharacterCard';
import { EventName, Subtype } from '../../../core/Constants';

import type { ICharacterAbilityRegistar } from '../../../core/card/propertyMixins/CharacterProperties';


export default class PepperQuickThinkingPuppy extends CharacterCard {
    protected override getImplementationId () {
        return {
            id: '167_ARI',
            internalName: 'pepper_quick-thinking puppy',
        };
    }

    public override setupCardAbilities(registrar: ICharacterAbilityRegistar<this>) {
        registrar.addTriggeredAbility({
            title: '[IN THE NICK OF TIME] Whenever one of your Puppy characters is banished, you may put that card into your inkwell facedown and exerted.',
            optional: true,
            when: {
                [EventName.OnCardBanished]: (event, context) =>
                    event.card.owner === context.source.owner &&
                    event.card.isCharacter() &&
                    event.card.hasSomeSubtype(Subtype.Puppy)
            },
            immediateEffect: AbilityHelper.immediateEffects.inkCard((context) => ({ target: context.event.card }))
        });
    }
}
