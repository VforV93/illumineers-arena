// rules_text: Rush PIXLEXIA When you play this character, she gains Evasive until the start of your next turn.

import AbilityHelper from '../../../AbilityHelper';
import { CharacterCard } from '../../../core/card/CharacterCard';
import { KeywordName } from '../../../core/Constants';

import type { ICharacterAbilityRegistar } from '../../../core/card/propertyMixins/CharacterProperties';

export default class VanellopeVonSchweetzRandomRosterRacer extends CharacterCard {
    protected override getImplementationId() {
        return {
            id: '124_SSK',
            internalName: 'vanellope von schweetz_random roster racer',
        };
    }

    public override setupCardAbilities(registrar: ICharacterAbilityRegistar<this>) {
        registrar.addWhenPlayedAbility({
            title: '[PIXLEXIA] When you play this character, she gains Evasive until the start of your next turn.',
            immediateEffect: AbilityHelper.immediateEffects.cardLastingEffectUntilStartOfNextTurn((context) => ({
                target: context.source,
                targetPlayer: context.source.owner,
                effect: AbilityHelper.ongoingEffects.gainKeyword({ keyword: KeywordName.Evasive })
            }))
        });
    }
}
