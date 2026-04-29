import AbilityHelper from '../../../AbilityHelper';
import { CharacterCard } from '../../../core/card/CharacterCard';
import { KeywordName } from '../../../core/Constants';

import type { ICharacterAbilityRegistar } from '../../../core/card/propertyMixins/CharacterProperties';

// rules_text: Ward (Opponents can't choose this character except to challenge.) EERIE PAIR Your characters named Flotsam gain Ward.
// flavor_text: There must be powerful lore here, very powerful.

export default class JetsamRiffraff extends CharacterCard {
    protected override getImplementationId () {
        return {
            id: '76_INK',
            internalName: 'jetsam_riffraff',
        };
    }

    public override setupCardAbilities(registrar: ICharacterAbilityRegistar<this>) {
        registrar.addConstantAbility({
            title: '[EERIE PAIR] Your characters named Flotsam gain Ward.',
            matchTarget: (card, context) =>
                card.isCharacter() &&
                card.controller === context.source.controller &&
                card.hasName('Flotsam'),
            ongoingEffect: AbilityHelper.ongoingEffects.gainKeyword(KeywordName.Ward),
        });
    }
}
