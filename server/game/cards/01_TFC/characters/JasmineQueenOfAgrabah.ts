import AbilityHelper from '../../../AbilityHelper';
import type { ICharacterAbilityRegistar } from '../../../core/card/propertyMixins/CharacterProperties';
import { CharacterCard } from '../../../core/card/CharacterCard';
import { CardType, RelativePlayer } from '../../../core/Constants';

// rules_text: Shift 3 (You may pay 3 to play this on top of one of your characters named Jasmine.) CARETAKER When you play this character and whenever she quests, you may remove up to 2 damage from each of your characters.
// Note: Shift 3 is handled by the engine via keywords[] in the card JSON — no code required.

export default class JasmineQueenOfAgrabah extends CharacterCard {
    protected override getImplementationId() {
        return {
            id: '149_TFC',
            internalName: 'jasmine_queen of agrabah',
        };
    }

    public override setupCardAbilities(registrar: ICharacterAbilityRegistar<this>) {
        this.addPrintedTextAbility({
            name: '[CARETAKER]',
            text: 'When you play this character and whenever she quests, you may remove up to 2 damage from each of your characters.'
        });

        registrar.addWhenPlayedAbility({
            title: '[CARETAKER] When you play this character, you may remove up to 2 damage from each of your characters.',
            hideFromPanel: true,
            optional: true,
            immediateEffect: AbilityHelper.immediateEffects.distributeHealingAmong((context) => {
                const myCharacters = context.player.getPlayCharacters();
                return {
                    amountToDistribute: myCharacters.length * 2,
                    maxPerTarget: 2,
                    canChooseNoTargets: true,
                    canDistributeLess: true,
                    controller: RelativePlayer.Self,
                    cardTypeFilter: CardType.Character,
                    isRemoving: true,
                    maxTargets: myCharacters.length,
                };
            }),
        });

        registrar.addWhenQuestTriggeredAbility({
            title: '[CARETAKER] Whenever she quests, you may remove up to 2 damage from each of your characters.',
            hideFromPanel: true,
            optional: true,
            immediateEffect: AbilityHelper.immediateEffects.distributeHealingAmong((context) => {
                const myCharacters = context.player.getPlayCharacters();
                return {
                    amountToDistribute: myCharacters.length * 2,
                    maxPerTarget: 2,
                    canChooseNoTargets: true,
                    canDistributeLess: true,
                    controller: RelativePlayer.Self,
                    cardTypeFilter: CardType.Character,
                    isRemoving: true,
                    maxTargets: myCharacters.length,
                };
            }),
        });
    }
}
