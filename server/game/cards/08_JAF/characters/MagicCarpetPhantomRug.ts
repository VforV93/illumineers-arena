import AbilityHelper from '../../../AbilityHelper';
import { CharacterCard } from '../../../core/card/CharacterCard';
import { KeywordName, Subtype } from '../../../core/Constants';

import type { ICharacterAbilityRegistar } from '../../../core/card/propertyMixins/CharacterProperties';

// rules_text: Vanish (When an opponent chooses this character for an action, banish them.) SPECTRAL FORCE Your other Illusion characters gain Challenger +1. (They get +1 while challenging.)

export default class MagicCarpetPhantomRug extends CharacterCard {
    protected override getImplementationId() {
        return {
            id: '183_JAF',
            internalName: 'magic carpet_phantom rug',
        };
    }

    public override setupCardAbilities(registrar: ICharacterAbilityRegistar<this>) {
        registrar.addConstantAbility({
            title: '[SPECTRAL FORCE] Your other Illusion characters gain Challenger +1.',
            matchTarget: (card, context) => card.owner === context.source.owner && card !== context.source && card.isCharacter() && card.hasSomeSubtype(Subtype.Illusion),
            ongoingEffect: AbilityHelper.ongoingEffects.gainKeyword({ keyword: KeywordName.Challenger, amount: 1 })
        });
    }
}
