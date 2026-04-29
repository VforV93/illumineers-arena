import AbilityHelper from '../../../AbilityHelper';
import { CharacterCard } from '../../../core/card/CharacterCard';
import { KeywordName } from '../../../core/Constants';

import type { ICharacterAbilityRegistar } from '../../../core/card/propertyMixins/CharacterProperties';

// rules_text: Ward (Opponents can't choose this character except to challenge.) PROTECTIVE GODDESS Your characters named Zeus gain Ward. YOU'RE A TRUE HERO Your characters named Hercules gain Evasive. (Only characters with Evasive can challenge them.)

export default class HeraQueenOfTheGods extends CharacterCard {
    protected override getImplementationId () {
        return {
            id: '76_URS',
            internalName: 'hera_queen of the gods',
        };
    }

    public override setupCardAbilities(registrar: ICharacterAbilityRegistar<this>) {
        registrar.addConstantAbility({
            title: '[PROTECTIVE GODDESS] Your characters named Zeus gain Ward.',
            matchTarget: (card, context) =>
                card.isCharacter() &&
                card.controller === context.source.controller &&
                card.hasName('Zeus'),
            ongoingEffect: AbilityHelper.ongoingEffects.gainKeyword(KeywordName.Ward),
        });

        registrar.addConstantAbility({
            title: '[YOU\'RE A TRUE HERO] Your characters named Hercules gain Evasive.',
            matchTarget: (card, context) =>
                card.isCharacter() &&
                card.controller === context.source.controller &&
                card.hasName('Hercules'),
            ongoingEffect: AbilityHelper.ongoingEffects.gainKeyword(KeywordName.Evasive),
        });
    }
}
