import AbilityHelper from '../../../AbilityHelper';
import { CharacterCard } from '../../../core/card/CharacterCard';
import { KeywordName, RelativePlayer } from '../../../core/Constants';

import type { ICharacterAbilityRegistar } from '../../../core/card/propertyMixins/CharacterProperties';

// rules_text: Rush (This character can challenge the turn they're played.) YOU COWARD! While this character is exerted, opposing characters with Evasive gain Reckless. (They can't quest and must challenge if able.)
// flavor_text: You wouldn't dare fight old Hook man-to-man!

export default class CaptainHookRuthlessPirate extends CharacterCard {
    protected override getImplementationId () {
        return {
            id: '107_TFC',
            internalName: 'captain hook_ruthless pirate',
        };
    }

    public override setupCardAbilities(registrar: ICharacterAbilityRegistar<this>) {
        registrar.addConstantAbility({
            title: '[YOU COWARD!] While this character is exerted, opposing characters with Evasive gain Reckless.',
            condition: (context) => context.source.exerted === true,
            targetController: RelativePlayer.Opponent,
            matchTarget: (card) => card.isCharacter() && card.hasSomeKeyword(KeywordName.Evasive),
            ongoingEffect: AbilityHelper.ongoingEffects.gainKeyword({ keyword: KeywordName.Reckless }),
        });
    }
}
