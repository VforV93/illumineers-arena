import AbilityHelper from '../../../AbilityHelper';
import { CharacterCard } from '../../../core/card/CharacterCard';
import { KeywordName } from '../../../core/Constants';

import type { ICharacterAbilityRegistar } from '../../../core/card/propertyMixins/CharacterProperties';

// rules_text: Shift 3 (You may pay 3 to play this on top of one of your characters named Cogsworth.) Ward (Opponents can't choose this character except to challenge.) UNWIND Your other characters gain Resist +1 (Damage dealt to them is reduced by 1.)

export default class CogsworthGrandfatherClock extends CharacterCard {
    protected override getImplementationId () {
        return {
            id: '142_ROF',
            internalName: 'cogsworth_grandfather clock',
        };
    }

    public override setupCardAbilities(registrar: ICharacterAbilityRegistar<this>) {
        registrar.addConstantAbility({
            title: '[UNWIND] Your other characters gain Resist +1.',
            matchTarget: (card, context) =>
                card.isCharacter() &&
                card.controller === context.source.controller &&
                card !== context.source,
            ongoingEffect: AbilityHelper.ongoingEffects.gainKeyword({ keyword: KeywordName.Resist, amount: 1 }),
        });
    }
}
