import AbilityHelper from '../../../AbilityHelper';
import { CharacterCard } from '../../../core/card/CharacterCard';
import { Subtype } from '../../../core/Constants';

import type { ICharacterAbilityRegistar } from '../../../core/card/propertyMixins/CharacterProperties';


export default class PerditaDeterminedMother extends CharacterCard {
    protected override getImplementationId() {
        return {
            id: '27_JAF',
            internalName: 'perdita_determined mother',
        };
    }

    public override setupCardAbilities(registrar: ICharacterAbilityRegistar<this>) {
        registrar.addWhenPlayedAbility({
            title: '[QUICK, EVERYONE HIDE] When you play this character, you may put all Puppy character cards from your discard into your inkwell facedown and exerted.',
            optional: true,
            immediateEffect: AbilityHelper.immediateEffects.sequential((context) => {
                const puppyCards = context.player.getDiscardCards({ condition: (card) => card.isCharacter() && card.hasSomeSubtype(Subtype.Puppy) });
                return puppyCards.map((card) => AbilityHelper.immediateEffects.inkCard(() => ({ target: card })));
            })
        });
    }
}
