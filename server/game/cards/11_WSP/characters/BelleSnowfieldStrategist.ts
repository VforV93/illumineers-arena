import AbilityHelper from '../../../AbilityHelper';
import { CharacterCard } from '../../../core/card/CharacterCard';

import type { ICharacterAbilityRegistar } from '../../../core/card/propertyMixins/CharacterProperties';

export default class BelleSnowfieldStrategist extends CharacterCard {
    protected override getImplementationId () {
        return {
            id: '158_WSP',
            internalName: 'belle_snowfield strategist',
        };
    }

    public override setupCardAbilities(registrar: ICharacterAbilityRegistar<this>) {
        registrar.addTriggeredAbility({
            title: '[WINTER STOCKPILE] Whenever one of your characters is banished, you may put that card from your discard into your inkwell facedown and exerted.',
            when: {
                onCardBanished: (event, context) =>
                    event.card.owner === context.player && event.card.isCharacter()
            },
            optional: true,
            immediateEffect: AbilityHelper.immediateEffects.inkCard((context) => ({ target: context.event.lastKnownInformation.card }))
        });
    }
}