import AbilityHelper from '../../../AbilityHelper';
import { CharacterCard } from '../../../core/card/CharacterCard';
import { DamageCounterType, EventName } from '../../../core/Constants';

import type { ICharacterAbilityRegistar } from '../../../core/card/propertyMixins/CharacterProperties';

export default class QueenOfHeartsUnpredictableBully extends CharacterCard {
    protected override getImplementationId() {
        return {
            id: '95_ARI',
            internalName: 'queen of hearts_unpredictable bully',
        };
    }

    public override setupCardAbilities(registrar: ICharacterAbilityRegistar<this>) {
        registrar.addTriggeredAbility({
            title: '[IF I LOSE MY TEMPER...] Whenever another character is played, put a damage counter on them.',
            when: {
                [EventName.OnCardPlayed]: (event, context) =>
                    event.card !== context.source &&
                    event.card.isCharacter()
            },
            immediateEffect: AbilityHelper.immediateEffects.damageCounter((context) => ({
                target: context.event.card,
                type: DamageCounterType.Add,
                amount: 1
            }))
        });
    }
}
